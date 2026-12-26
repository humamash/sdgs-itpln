import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { hashPassword, verifyPassword } from "../auth";
import { publishCmsUpdate } from "../realtime";
import { shouldUseDarkText } from "./contrast";
import { withPgClient, withPgPool } from "./postgres";
import { toPublicState } from "./localRepository";
import type {
  AdminUserRecord,
  AuditLogEntry,
  CampusProfileRecord,
  CmsDatabase,
  CmsSectionName,
  HeroSlideRecord,
  NewsArticleRecord,
  PartnerRecord,
  PublicCmsState,
  RankingsSectionRecord,
  SdgGoalRecord,
  SdgReportRecord,
  SiteSettingsRecord,
  StatCounterRecord,
} from "./types";

const MAX_AUDIT_LOGS = 120;

// Public state is read on every page render (page + Layout favicon lookup).
// Cache it briefly per warm instance and dedupe concurrent loads so one
// navigation costs at most one database round-trip set per TTL window.
const PUBLIC_STATE_TTL_MS = 30_000;
let publicStateCache: { at: number; value: PublicCmsState } | null = null;
let publicStateInFlight: Promise<PublicCmsState> | null = null;

export function invalidatePublicStateCache(): void {
  publicStateCache = null;
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value) return value;
  return new Date().toISOString();
}

async function bumpVersionAndLog(
  client: PoolClient,
  actorUsername: string,
  action: AuditLogEntry["action"],
  section: CmsSectionName | "auth",
  summary: string
): Promise<{ version: number; updatedAt: string }> {
  const now = new Date().toISOString();
  const metaRes = await client.query<{ version: string; updated_at: Date }>(
    `INSERT INTO cms_meta (id, version, updated_at)
     VALUES (1, 2, $1)
     ON CONFLICT (id) DO UPDATE
     SET version = cms_meta.version + 1, updated_at = $1
     RETURNING version::text AS version, updated_at`,
    [now]
  );

  await client.query(
    `INSERT INTO audit_logs (id, username, action, section, summary, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [`log-${randomUUID().slice(0, 8)}`, actorUsername, action, section, summary, now]
  );

  await client.query(
    `DELETE FROM audit_logs
     WHERE id IN (
       SELECT id FROM audit_logs
       ORDER BY created_at DESC
       OFFSET $1
     )`,
    [MAX_AUDIT_LOGS]
  );

  return {
    version: Number(metaRes.rows[0]?.version || 1),
    updatedAt: toIso(metaRes.rows[0]?.updated_at || now),
  };
}

async function runTx<T>(
  actorUsername: string,
  action: AuditLogEntry["action"],
  section: CmsSectionName | "auth",
  summary: string,
  fn: (client: PoolClient) => Promise<T>,
  broadcast?: { section: CmsSectionName | "all"; goalNumber?: number }
): Promise<T> {
  const outcome = await withPgClient(async (client) => {
    await client.query("BEGIN");
    try {
      const result = await fn(client);
      const meta = await bumpVersionAndLog(
        client,
        actorUsername,
        action,
        section,
        summary
      );
      await client.query("COMMIT");
      return { result, meta };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw err;
    }
  });

  invalidatePublicStateCache();

  if (broadcast) {
    publishCmsUpdate({
      type: "cms:update",
      version: outcome.meta.version,
      section: broadcast.section,
      goalNumber: broadcast.goalNumber,
      updatedAt: outcome.meta.updatedAt,
    });
  }

  return outcome.result;
}

async function loadFullDatabasePg(client: PoolClient): Promise<CmsDatabase> {
  const [metaRes, sectionsRes, goalsRes, newsRes, reportsRes, usersRes, logsRes] =
    await Promise.all([
      client.query<{ version: string; updated_at: Date }>(
        "SELECT version::text AS version, updated_at FROM cms_meta WHERE id = 1"
      ),
      client.query<{ section_key: string; payload: unknown }>(
        "SELECT section_key, payload FROM cms_sections"
      ),
      client.query<{ payload: SdgGoalRecord }>(
        "SELECT payload FROM sdg_goals ORDER BY goal_number ASC"
      ),
      client.query<{ payload: NewsArticleRecord }>(
        "SELECT payload FROM news_articles ORDER BY published_date DESC, created_at DESC"
      ),
      client.query<{ payload: SdgReportRecord }>(
        "SELECT payload FROM sdg_reports ORDER BY year ASC, sort_order ASC"
      ),
      client.query<{
        id: string;
        username: string;
        display_name: string;
        password_hash: string;
        role: "admin";
        updated_at: Date;
      }>("SELECT id, username, display_name, password_hash, role, updated_at FROM admin_users"),
      client.query<{
        id: string;
        username: string;
        action: AuditLogEntry["action"];
        section: string;
        summary: string;
        created_at: Date;
      }>(
        "SELECT id, username, action, section, summary, created_at FROM audit_logs ORDER BY created_at DESC LIMIT $1",
        [MAX_AUDIT_LOGS]
      ),
    ]);

  const sectionMap = new Map<string, unknown>();
  for (const row of sectionsRes.rows) {
    sectionMap.set(row.section_key, row.payload);
  }

  const version = Number(metaRes.rows[0]?.version || 1);
  const updatedAt = toIso(metaRes.rows[0]?.updated_at);

  return {
    version,
    updatedAt,
    siteSettings: sectionMap.get("siteSettings") as SiteSettingsRecord,
    heroSlides: (sectionMap.get("heroSlides") as HeroSlideRecord[]) || [],
    campusProfile: sectionMap.get("campusProfile") as CampusProfileRecord,
    rankings: sectionMap.get("rankings") as RankingsSectionRecord,
    stats: (sectionMap.get("stats") as StatCounterRecord[]) || [],
    partners: (sectionMap.get("partners") as PartnerRecord[]) || [],
    sdgGoals: goalsRes.rows.map((r) => r.payload),
    news: newsRes.rows.map((r) => r.payload),
    reports: reportsRes.rows.map((r) => r.payload),
    adminUsers: usersRes.rows.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.display_name,
      passwordHash: u.password_hash,
      role: u.role,
      updatedAt: toIso(u.updated_at),
    })),
    auditLogs: logsRes.rows.map((l) => ({
      id: l.id,
      username: l.username,
      action: l.action,
      section: l.section,
      summary: l.summary,
      createdAt: toIso(l.created_at),
    })),
  };
}

async function saveSection(
  client: PoolClient,
  key: string,
  payload: unknown
): Promise<void> {
  await client.query(
    `INSERT INTO cms_sections (section_key, payload, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (section_key) DO UPDATE
     SET payload = EXCLUDED.payload, updated_at = NOW()`,
    [key, JSON.stringify(payload)]
  );
}

export const postgresCmsRepository = {
  getDriverName(): "postgres" {
    return "postgres";
  },

  async getPublicState(): Promise<PublicCmsState> {
    if (
      publicStateCache &&
      Date.now() - publicStateCache.at < PUBLIC_STATE_TTL_MS
    ) {
      return publicStateCache.value;
    }
    if (publicStateInFlight) return publicStateInFlight;

    publicStateInFlight = (async () => {
      // Lean public load: skip admin_users (password hashes) and audit_logs,
      // and run the remaining queries in parallel on the pool instead of
      // serially on one client.
      const db = await withPgPool(async (pool) => {
        const [metaRes, sectionsRes, goalsRes, newsRes, reportsRes] =
          await Promise.all([
            pool.query<{ version: string; updated_at: Date }>(
              "SELECT version::text AS version, updated_at FROM cms_meta WHERE id = 1"
            ),
            pool.query<{ section_key: string; payload: unknown }>(
              "SELECT section_key, payload FROM cms_sections"
            ),
            pool.query<{ payload: SdgGoalRecord }>(
              "SELECT payload FROM sdg_goals ORDER BY goal_number ASC"
            ),
            pool.query<{ payload: NewsArticleRecord }>(
              "SELECT payload FROM news_articles ORDER BY published_date DESC, created_at DESC"
            ),
            pool.query<{ payload: SdgReportRecord }>(
              "SELECT payload FROM sdg_reports ORDER BY year ASC, sort_order ASC"
            ),
          ]);
        const sectionMap = new Map<string, unknown>();
        for (const row of sectionsRes.rows) {
          sectionMap.set(row.section_key, row.payload);
        }
        return {
          version: Number(metaRes.rows[0]?.version || 1),
          updatedAt: toIso(metaRes.rows[0]?.updated_at),
          siteSettings: sectionMap.get("siteSettings") as SiteSettingsRecord,
          heroSlides:
            (sectionMap.get("heroSlides") as HeroSlideRecord[]) || [],
          campusProfile: sectionMap.get(
            "campusProfile"
          ) as CampusProfileRecord,
          rankings: sectionMap.get("rankings") as RankingsSectionRecord,
          stats: (sectionMap.get("stats") as StatCounterRecord[]) || [],
          partners: (sectionMap.get("partners") as PartnerRecord[]) || [],
          sdgGoals: goalsRes.rows.map((r) => r.payload),
          news: newsRes.rows.map((r) => r.payload),
          reports: reportsRes.rows.map((r) => r.payload),
          adminUsers: [],
          auditLogs: [],
        } satisfies CmsDatabase;
      });
      const value = toPublicState(db);
      publicStateCache = { at: Date.now(), value };
      return value;
    })();

    try {
      return await publicStateInFlight;
    } finally {
      publicStateInFlight = null;
    }
  },

  async getFullDatabase(): Promise<CmsDatabase> {
    return withPgClient((client) => loadFullDatabasePg(client));
  },

  async getSdgByNumber(goalNumber: number): Promise<SdgGoalRecord | null> {
    return withPgClient(async (client) => {
      const res = await client.query<{ payload: SdgGoalRecord }>(
        "SELECT payload FROM sdg_goals WHERE goal_number = $1",
        [goalNumber]
      );
      return res.rows[0]?.payload || null;
    });
  },

  async authenticateAdmin(
    username: string,
    password: string
  ): Promise<AdminUserRecord | null> {
    const cleanUsername = username.trim().toLowerCase();
    const user = await withPgClient(async (client) => {
      const res = await client.query<{
        id: string;
        username: string;
        display_name: string;
        password_hash: string;
        role: "admin";
        updated_at: Date;
      }>(
        "SELECT id, username, display_name, password_hash, role, updated_at FROM admin_users WHERE LOWER(username) = $1 LIMIT 1",
        [cleanUsername]
      );
      const row = res.rows[0];
      if (!row) return null;
      return {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        passwordHash: row.password_hash,
        role: row.role,
        updatedAt: toIso(row.updated_at),
      } satisfies AdminUserRecord;
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return null;
    }

    await runTx(
      user.username,
      "login",
      "auth",
      `Login admin berhasil (${user.username})`,
      async () => undefined
    );

    return user;
  },

  async changeAdminPassword(
    username: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanUsername = username.trim().toLowerCase();
    const user = await withPgClient(async (client) => {
      const res = await client.query<{
        id: string;
        username: string;
        password_hash: string;
      }>(
        "SELECT id, username, password_hash FROM admin_users WHERE LOWER(username) = $1 LIMIT 1",
        [cleanUsername]
      );
      return res.rows[0] || null;
    });

    if (!user) {
      return { ok: false, error: "Akun admin tidak ditemukan." };
    }
    if (!verifyPassword(currentPassword, user.password_hash)) {
      return { ok: false, error: "Password saat ini tidak sesuai." };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: "Password baru minimal 8 karakter." };
    }
    if (newPassword === currentPassword) {
      return {
        ok: false,
        error: "Password baru harus berbeda dari password saat ini.",
      };
    }

    const nextHash = hashPassword(newPassword);
    await runTx(
      user.username,
      "password_change",
      "auth",
      "Password akun admin diperbarui",
      async (client) => {
        await client.query(
          `UPDATE admin_users
           SET password_hash = $1, updated_at = NOW()
           WHERE id = $2`,
          [nextHash, user.id]
        );
      }
    );

    return { ok: true };
  },

  async updateRankings(
    username: string,
    rankings: RankingsSectionRecord,
    summary: string
  ): Promise<RankingsSectionRecord> {
    const normalized: RankingsSectionRecord = {
      ...rankings,
      overallRanks: rankings.overallRanks.map((r, idx) => ({
        ...r,
        sortOrder: idx + 1,
      })),
      sdgRanks: rankings.sdgRanks.map((r, idx) => ({
        ...r,
        sortOrder: idx + 1,
      })),
    };
    return runTx(
      username,
      "update",
      "rankings",
      summary,
      async (client) => {
        await saveSection(client, "rankings", normalized);
        return normalized;
      },
      { section: "rankings" }
    );
  },

  async updateSdgGoal(
    username: string,
    goalNumber: number,
    updatedGoal: SdgGoalRecord,
    summary: string
  ): Promise<SdgGoalRecord> {
    const now = new Date().toISOString();
    const normalized: SdgGoalRecord = {
      ...updatedGoal,
      number: goalNumber,
      code: `SDG ${goalNumber < 10 ? `0${goalNumber}` : goalNumber}`,
      isDarkText: shouldUseDarkText(updatedGoal.colorHex),
      updatedAt: now,
    };

    return runTx(
      username,
      "update",
      "sdgGoals",
      summary,
      async (client) => {
        const res = await client.query(
          `UPDATE sdg_goals
           SET code = $2, name = $3, name_id = $4, color_hex = $5,
               is_dark_text = $6, actions = $7, publications = $8,
               priority_flag = $9, payload = $10::jsonb, updated_at = $11
           WHERE goal_number = $1`,
          [
            goalNumber,
            normalized.code,
            normalized.name,
            normalized.nameId,
            normalized.colorHex,
            Boolean(normalized.isDarkText),
            normalized.actions,
            normalized.publications,
            Boolean(normalized.priorityFlag),
            JSON.stringify(normalized),
            now,
          ]
        );
        if ((res.rowCount || 0) === 0) {
          throw new Error(`SDG ${goalNumber} tidak ditemukan.`);
        }
        return normalized;
      },
      { section: "sdgGoals", goalNumber }
    );
  },

  async updateHeroSlides(
    username: string,
    slides: HeroSlideRecord[],
    summary: string
  ): Promise<HeroSlideRecord[]> {
    const normalized = slides.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
    return runTx(
      username,
      "update",
      "heroSlides",
      summary,
      async (client) => {
        await saveSection(client, "heroSlides", normalized);
        return normalized;
      },
      { section: "heroSlides" }
    );
  },

  async updateCampusProfile(
    username: string,
    profile: CampusProfileRecord,
    summary: string
  ): Promise<CampusProfileRecord> {
    return runTx(
      username,
      "update",
      "campusProfile",
      summary,
      async (client) => {
        await saveSection(client, "campusProfile", profile);
        return profile;
      },
      { section: "campusProfile" }
    );
  },

  async updateStats(
    username: string,
    stats: StatCounterRecord[],
    summary: string
  ): Promise<StatCounterRecord[]> {
    const normalized = stats.map((st, idx) => ({ ...st, sortOrder: idx + 1 }));
    return runTx(
      username,
      "update",
      "stats",
      summary,
      async (client) => {
        await saveSection(client, "stats", normalized);
        return normalized;
      },
      { section: "stats" }
    );
  },

  async updatePartners(
    username: string,
    partners: PartnerRecord[],
    summary: string
  ): Promise<PartnerRecord[]> {
    const normalized = partners.map((p, idx) => ({ ...p, sortOrder: idx + 1 }));
    return runTx(
      username,
      "update",
      "partners",
      summary,
      async (client) => {
        await saveSection(client, "partners", normalized);
        return normalized;
      },
      { section: "partners" }
    );
  },

  async updateSiteSettings(
    username: string,
    settings: SiteSettingsRecord,
    summary: string
  ): Promise<SiteSettingsRecord> {
    return runTx(
      username,
      "update",
      "siteSettings",
      summary,
      async (client) => {
        await saveSection(client, "siteSettings", settings);
        return settings;
      },
      { section: "siteSettings" }
    );
  },

  async upsertNewsArticle(
    username: string,
    article: Omit<NewsArticleRecord, "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ): Promise<NewsArticleRecord> {
    const now = new Date().toISOString();
    return runTx(
      username,
      "create",
      "news",
      `Menyimpan berita "${article.title}" (${[
        "Portal News",
        article.showOnRankings ? "Peringkat THE Impact" : null,
        article.sdgNumbers.length > 0
          ? `SDG ${article.sdgNumbers.join(", ")}`
          : null,
      ]
        .filter(Boolean)
        .join(" & ")})`,
      async (client) => {
        const existingRes = await client.query<{ created_at: Date }>(
          "SELECT created_at FROM news_articles WHERE id = $1",
          [article.id]
        );
        const existing = existingRes.rows[0];
        let finalSlug = article.slug;
        if (!existing && finalSlug) {
          const conflictRes = await client.query(
            "SELECT 1 FROM news_articles WHERE LOWER(slug) = LOWER($1) AND id <> $2 LIMIT 1",
            [finalSlug, article.id]
          );
          if ((conflictRes.rowCount || 0) > 0) {
            finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
          }
        }
        const saved: NewsArticleRecord = {
          ...article,
          slug: finalSlug,
          createdAt: existing ? toIso(existing.created_at) : article.createdAt || now,
          updatedAt: now,
        };
        await client.query(
          `INSERT INTO news_articles
             (id, slug, title, category, published_date, show_on_rankings, sdg_numbers, payload, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)
           ON CONFLICT (id) DO UPDATE SET
             slug = EXCLUDED.slug,
             title = EXCLUDED.title,
             category = EXCLUDED.category,
             published_date = EXCLUDED.published_date,
             show_on_rankings = EXCLUDED.show_on_rankings,
             sdg_numbers = EXCLUDED.sdg_numbers,
             payload = EXCLUDED.payload,
             updated_at = EXCLUDED.updated_at`,
          [
            saved.id,
            saved.slug || null,
            saved.title,
            saved.category || "",
            saved.publishedDate || "",
            Boolean(saved.showOnRankings),
            JSON.stringify(saved.sdgNumbers || []),
            JSON.stringify(saved),
            saved.createdAt,
            saved.updatedAt,
          ]
        );
        return saved;
      },
      { section: "news" }
    );
  },

  async upsertSyncedNewsArticles(
    articles: NewsArticleRecord[],
    triggerSource = "auto-sync"
  ): Promise<NewsArticleRecord[]> {
    if (articles.length === 0) return [];
    const summaryTitles = articles
      .slice(0, 3)
      .map((a) => `"${a.title}"`)
      .join(", ");
    const suffix = articles.length > 3 ? ` (+${articles.length - 3} lainnya)` : "";

    return runTx(
      triggerSource,
      "create",
      "news",
      `Sinkronisasi otomatis ${articles.length} berita SDGs dari itpln.ac.id (${summaryTitles}${suffix})`,
      async (client) => {
        const inserted: NewsArticleRecord[] = [];
        for (const item of articles) {
          const exists = await client.query(
            "SELECT 1 FROM news_articles WHERE id = $1 LIMIT 1",
            [item.id]
          );
          if ((exists.rowCount || 0) > 0) continue;

          const candidate = { ...item };
          if (candidate.slug) {
            const slugConflict = await client.query(
              "SELECT 1 FROM news_articles WHERE LOWER(slug) = LOWER($1) LIMIT 1",
              [candidate.slug]
            );
            if ((slugConflict.rowCount || 0) > 0) {
              candidate.slug = `${candidate.slug.slice(0, 108)}-${Date.now().toString().slice(-4)}`;
            }
          }

          await client.query(
            `INSERT INTO news_articles
               (id, slug, title, category, published_date, show_on_rankings, sdg_numbers, payload, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)
             ON CONFLICT (id) DO NOTHING`,
            [
              candidate.id,
              candidate.slug || null,
              candidate.title,
              candidate.category || "",
              candidate.publishedDate || "",
              Boolean(candidate.showOnRankings),
              JSON.stringify(candidate.sdgNumbers || []),
              JSON.stringify(candidate),
              candidate.createdAt,
              candidate.updatedAt,
            ]
          );
          inserted.push(candidate);
        }
        return inserted;
      },
      { section: "news" }
    );
  },

  async deleteNewsArticle(
    username: string,
    newsId: string
  ): Promise<{ deleted: boolean; title?: string }> {
    let removedTitle: string | undefined;
    const deleted = await runTx(
      username,
      "delete",
      "news",
      `Menghapus berita (ID: ${newsId})`,
      async (client) => {
        const res = await client.query<{ title: string }>(
          "DELETE FROM news_articles WHERE id = $1 RETURNING title",
          [newsId]
        );
        if ((res.rowCount || 0) === 0) return false;
        removedTitle = res.rows[0]?.title;
        return true;
      },
      { section: "news" }
    );

    if (deleted && newsId.startsWith("news-wp-")) {
      void import("../newsAutoSync")
        .then((m) => m.markWpNewsSuppressed(newsId))
        .catch(() => undefined);
    }

    return { deleted, title: removedTitle };
  },

  async upsertReport(
    username: string,
    report: Omit<SdgReportRecord, "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ): Promise<SdgReportRecord> {
    const now = new Date().toISOString();
    return runTx(
      username,
      "update",
      "reports",
      `Menyimpan laporan "${report.title}" (/reports/${report.slug})`,
      async (client) => {
        const existingRes = await client.query<{
          sort_order: number;
          created_at: Date;
        }>("SELECT sort_order, created_at FROM sdg_reports WHERE id = $1", [
          report.id,
        ]);
        const existing = existingRes.rows[0];
        const slugConflictRes = await client.query(
          "SELECT 1 FROM sdg_reports WHERE slug = $1 AND id <> $2 LIMIT 1",
          [report.slug, report.id]
        );
        const finalSlug =
          (slugConflictRes.rowCount || 0) > 0
            ? `${report.slug}-${Date.now().toString().slice(-4)}`
            : report.slug;

        let nextSortOrder = report.sortOrder || existing?.sort_order || 0;
        if (!nextSortOrder) {
          const cntRes = await client.query<{ cnt: string }>(
            "SELECT COUNT(*)::text AS cnt FROM sdg_reports"
          );
          nextSortOrder = Number(cntRes.rows[0]?.cnt || 0) + 1;
        }

        const saved: SdgReportRecord = {
          ...report,
          slug: finalSlug,
          sortOrder: nextSortOrder,
          createdAt: existing ? toIso(existing.created_at) : report.createdAt || now,
          updatedAt: now,
        };

        await client.query(
          `INSERT INTO sdg_reports
             (id, slug, year, title, sort_order, payload, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
           ON CONFLICT (id) DO UPDATE SET
             slug = EXCLUDED.slug,
             year = EXCLUDED.year,
             title = EXCLUDED.title,
             sort_order = EXCLUDED.sort_order,
             payload = EXCLUDED.payload,
             updated_at = EXCLUDED.updated_at`,
          [
            saved.id,
            saved.slug,
            saved.year,
            saved.title,
            saved.sortOrder,
            JSON.stringify(saved),
            saved.createdAt,
            saved.updatedAt,
          ]
        );
        return saved;
      },
      { section: "reports" }
    );
  },

  async deleteReport(
    username: string,
    reportId: string
  ): Promise<{ deleted: boolean; title?: string }> {
    let removedTitle: string | undefined;
    const deleted = await runTx(
      username,
      "delete",
      "reports",
      `Menghapus laporan SDGs (ID: ${reportId})`,
      async (client) => {
        const res = await client.query<{ title: string }>(
          "DELETE FROM sdg_reports WHERE id = $1 RETURNING title",
          [reportId]
        );
        if ((res.rowCount || 0) === 0) return false;
        removedTitle = res.rows[0]?.title;
        return true;
      },
      { section: "reports" }
    );
    return { deleted, title: removedTitle };
  },
};

export interface StoredUploadMeta {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
}

export async function listUploadedFilesPg(
  folder: string
): Promise<StoredUploadMeta[]> {
  return withPgClient(async (client) => {
    const res = await client.query<{
      filename: string;
      size_bytes: number;
      created_at: Date;
    }>(
      `SELECT filename, size_bytes, created_at
       FROM uploaded_files
       WHERE folder = $1
       ORDER BY created_at DESC`,
      [folder]
    );
    return res.rows.map((r) => ({
      filename: r.filename,
      url: `/uploads/${folder}/${r.filename}`,
      size: r.size_bytes,
      uploadedAt: toIso(r.created_at),
    }));
  });
}

export async function saveUploadedFilePg(
  folder: string,
  filename: string,
  mimeType: string,
  content: Buffer
): Promise<void> {
  await withPgClient(async (client) => {
    await client.query(
      `INSERT INTO uploaded_files (folder, filename, mime_type, size_bytes, content, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (folder, filename) DO UPDATE SET
         mime_type = EXCLUDED.mime_type,
         size_bytes = EXCLUDED.size_bytes,
         content = EXCLUDED.content,
         created_at = NOW()`,
      [folder, filename, mimeType, content.length, content]
    );
  });
}

export async function getUploadedFilePg(
  folder: string,
  filename: string
): Promise<{ mimeType: string; sizeBytes: number; content: Buffer; createdAt: Date } | null> {
  return withPgClient(async (client) => {
    const res = await client.query<{
      mime_type: string;
      size_bytes: number;
      content: Buffer;
      created_at: Date;
    }>(
      `SELECT mime_type, size_bytes, content, created_at
       FROM uploaded_files
       WHERE folder = $1 AND filename = $2
       LIMIT 1`,
      [folder, filename]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      content: row.content,
      createdAt: row.created_at instanceof Date ? row.created_at : new Date(row.created_at),
    };
  });
}

export async function deleteUploadedFilePg(
  folder: string,
  filename: string
): Promise<boolean> {
  return withPgClient(async (client) => {
    const res = await client.query(
      "DELETE FROM uploaded_files WHERE folder = $1 AND filename = $2",
      [folder, filename]
    );
    return (res.rowCount || 0) > 0;
  });
}
