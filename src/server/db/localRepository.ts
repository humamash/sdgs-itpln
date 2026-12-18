import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "../auth";
import { publishCmsUpdate } from "../realtime";
import { shouldUseDarkText } from "./contrast";
import { createInitialSeedDatabase } from "./seed";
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

const GLOBAL_STORE_KEY = "__itplnSdgsCmsStoreState";

interface StoreState {
  db: CmsDatabase | null;
  mtimeMs: number;
  writeQueue: Promise<void>;
}

function getStoreState(): StoreState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_STORE_KEY]) {
    g[GLOBAL_STORE_KEY] = { db: null, mtimeMs: 0, writeQueue: Promise.resolve() };
  }
  return g[GLOBAL_STORE_KEY] as StoreState;
}

function getDataFilePath(): string {
  const custom = process.env.CMS_DATA_FILE;
  if (custom) return path.resolve(custom);
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "sdgs-itpln", "sdgs-cms.json");
  }
  return path.resolve(process.cwd(), "data", "sdgs-cms.json");
}

function writeDatabaseAtomicSync(db: CmsDatabase): number {
  const filePath = getDataFilePath();
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return Date.now();
  }
}

function normalizeHeroSlidesMigration(db: CmsDatabase): boolean {
  const first = Array.isArray(db.heroSlides) ? db.heroSlides[0] : undefined;
  const isLegacyDefault =
    !first ||
    (db.heroSlides.length === 3 &&
      first.id === "slide-1" &&
      first.headline ===
        "Mengakselerasi Dekarbonisasi Menuju Net Zero Emission 2060") ||
    (db.heroSlides.length === 1 &&
      first.id === "hero-main" &&
      first.headline === "SDGS ITPLN" &&
      first.subheadline === "Sustainable Development Goals");

  if (!isLegacyDefault) return false;
  db.heroSlides = createInitialSeedDatabase().heroSlides;
  return true;
}

function loadDatabase(): CmsDatabase {
  const state = getStoreState();
  const filePath = getDataFilePath();
  const fileExists = fs.existsSync(filePath);
  const diskMtime = fileExists ? fs.statSync(filePath).mtimeMs : 0;

  if (state.db && (!fileExists || diskMtime <= state.mtimeMs)) {
    let dirty = normalizeHeroSlidesMigration(state.db);
    if (!Array.isArray(state.db.reports) || state.db.reports.length === 0) {
      state.db.reports = createInitialSeedDatabase().reports;
      dirty = true;
    }
    if (dirty) {
      state.mtimeMs = writeDatabaseAtomicSync(state.db);
    }
    return state.db;
  }

  if (fileExists) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(filePath, "utf8")
      ) as CmsDatabase;
      if (parsed && Array.isArray(parsed.sdgGoals) && parsed.rankings) {
        let migrated = normalizeHeroSlidesMigration(parsed);
        if (!Array.isArray(parsed.news)) {
          parsed.news = [];
          migrated = true;
        }
        if (!Array.isArray(parsed.reports) || parsed.reports.length === 0) {
          parsed.reports = createInitialSeedDatabase().reports;
          migrated = true;
        }
        state.mtimeMs = migrated ? writeDatabaseAtomicSync(parsed) : diskMtime;
        state.db = parsed;
        return parsed;
      }
    } catch {
      // Fall through to fresh seed only if file is unreadable or corrupt.
    }
  }

  const seeded = createInitialSeedDatabase();
  state.mtimeMs = writeDatabaseAtomicSync(seeded);
  state.db = seeded;
  return seeded;
}

async function mutateDatabase<T>(
  actorUsername: string,
  action: AuditLogEntry["action"],
  section: CmsSectionName | "auth",
  summary: string,
  mutator: (draft: CmsDatabase) => T,
  broadcast?: { section: CmsSectionName | "all"; goalNumber?: number }
): Promise<T> {
  const state = getStoreState();

  const runMutation = (): T => {
    const current = loadDatabase();
    const draft = structuredClone(current);
    const now = new Date().toISOString();

    const result = mutator(draft);

    draft.version = (draft.version || 1) + 1;
    draft.updatedAt = now;
    draft.auditLogs = [
      {
        id: `log-${randomUUID().slice(0, 8)}`,
        username: actorUsername,
        action,
        section,
        summary,
        createdAt: now,
      },
      ...(draft.auditLogs || []),
    ].slice(0, 120);

    state.mtimeMs = writeDatabaseAtomicSync(draft);
    state.db = draft;

    if (broadcast) {
      publishCmsUpdate({
        type: "cms:update",
        version: draft.version,
        section: broadcast.section,
        goalNumber: broadcast.goalNumber,
        updatedAt: now,
      });
    }

    return result;
  };

  let out!: T;
  const next = state.writeQueue.then(() => {
    out = runMutation();
  });
  state.writeQueue = next.catch(() => undefined);
  await next;
  return out;
}

export function toPublicState(db: CmsDatabase): PublicCmsState {
  return {
    version: db.version,
    updatedAt: db.updatedAt,
    siteSettings: db.siteSettings,
    heroSlides: [...db.heroSlides].sort((a, b) => a.sortOrder - b.sortOrder),
    campusProfile: db.campusProfile,
    rankings: {
      ...db.rankings,
      overallRanks: [...db.rankings.overallRanks].sort(
        (a, b) => a.sortOrder - b.sortOrder
      ),
      sdgRanks: [...db.rankings.sdgRanks].sort(
        (a, b) => a.sortOrder - b.sortOrder
      ),
    },
    stats: [...db.stats].sort((a, b) => a.sortOrder - b.sortOrder),
    partners: [...db.partners].sort((a, b) => a.sortOrder - b.sortOrder),
    sdgGoals: [...db.sdgGoals].sort((a, b) => a.number - b.number),
    news: [...(db.news || [])].sort((a, b) =>
      b.publishedDate.localeCompare(a.publishedDate) || b.createdAt.localeCompare(a.createdAt)
    ),
    reports: [...(db.reports || [])]
      .sort((a, b) => a.year - b.year || a.sortOrder - b.sortOrder)
      .map(({ documentUrl: _hiddenDocUrl, ...publicReport }) => publicReport),
  };
}

export const localCmsRepository = {
  getDriverName(): "local" {
    return "local";
  },

  async getPublicState(): Promise<PublicCmsState> {
    void import("../newsAutoSync")
      .then((m) => m.ensureNewsAutoSyncStarted())
      .catch(() => undefined);
    return toPublicState(loadDatabase());
  },

  async getFullDatabase(): Promise<CmsDatabase> {
    return structuredClone(loadDatabase());
  },

  async getSdgByNumber(goalNumber: number): Promise<SdgGoalRecord | null> {
    const db = loadDatabase();
    return db.sdgGoals.find((g) => g.number === goalNumber) || null;
  },

  async authenticateAdmin(
    username: string,
    password: string
  ): Promise<AdminUserRecord | null> {
    const db = loadDatabase();
    const user = db.adminUsers.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!user) return null;
    if (!verifyPassword(password, user.passwordHash)) return null;

    await mutateDatabase(
      user.username,
      "login",
      "auth",
      `Login admin berhasil (${user.username})`,
      () => undefined
    );

    return user;
  },

  async changeAdminPassword(
    username: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    const db = loadDatabase();
    const targetUsername = username.trim().toLowerCase();
    const user = db.adminUsers.find(
      (u) => u.username.toLowerCase() === targetUsername
    );
    if (!user) {
      return { ok: false, error: "Akun admin tidak ditemukan." };
    }
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return { ok: false, error: "Password saat ini tidak sesuai." };
    }
    if (newPassword.length < 8) {
      return {
        ok: false,
        error: "Password baru minimal 8 karakter.",
      };
    }
    if (newPassword === currentPassword) {
      return {
        ok: false,
        error: "Password baru harus berbeda dari password saat ini.",
      };
    }

    await mutateDatabase(
      user.username,
      "password_change",
      "auth",
      "Password akun admin diperbarui",
      (draft) => {
        const target = draft.adminUsers.find(
          (u) => u.username.toLowerCase() === targetUsername
        );
        if (target) {
          target.passwordHash = hashPassword(newPassword);
          target.updatedAt = new Date().toISOString();
        }
      }
    );

    return { ok: true };
  },

  async updateRankings(
    username: string,
    rankings: RankingsSectionRecord,
    summary: string
  ): Promise<RankingsSectionRecord> {
    return mutateDatabase(
      username,
      "update",
      "rankings",
      summary,
      (draft) => {
        draft.rankings = {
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
        return draft.rankings;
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
    return mutateDatabase(
      username,
      "update",
      "sdgGoals",
      summary,
      (draft) => {
        const idx = draft.sdgGoals.findIndex((g) => g.number === goalNumber);
        if (idx === -1) {
          throw new Error(`SDG ${goalNumber} tidak ditemukan.`);
        }
        const now = new Date().toISOString();
        const normalized: SdgGoalRecord = {
          ...updatedGoal,
          number: goalNumber,
          code: `SDG ${goalNumber < 10 ? `0${goalNumber}` : goalNumber}`,
          isDarkText: shouldUseDarkText(updatedGoal.colorHex),
          updatedAt: now,
        };
        draft.sdgGoals[idx] = normalized;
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
    return mutateDatabase(
      username,
      "update",
      "heroSlides",
      summary,
      (draft) => {
        draft.heroSlides = slides.map((s, idx) => ({
          ...s,
          sortOrder: idx + 1,
        }));
        return draft.heroSlides;
      },
      { section: "heroSlides" }
    );
  },

  async updateCampusProfile(
    username: string,
    profile: CampusProfileRecord,
    summary: string
  ): Promise<CampusProfileRecord> {
    return mutateDatabase(
      username,
      "update",
      "campusProfile",
      summary,
      (draft) => {
        draft.campusProfile = profile;
        return draft.campusProfile;
      },
      { section: "campusProfile" }
    );
  },

  async updateStats(
    username: string,
    stats: StatCounterRecord[],
    summary: string
  ): Promise<StatCounterRecord[]> {
    return mutateDatabase(
      username,
      "update",
      "stats",
      summary,
      (draft) => {
        draft.stats = stats.map((st, idx) => ({
          ...st,
          sortOrder: idx + 1,
        }));
        return draft.stats;
      },
      { section: "stats" }
    );
  },

  async updatePartners(
    username: string,
    partners: PartnerRecord[],
    summary: string
  ): Promise<PartnerRecord[]> {
    return mutateDatabase(
      username,
      "update",
      "partners",
      summary,
      (draft) => {
        draft.partners = partners.map((p, idx) => ({
          ...p,
          sortOrder: idx + 1,
        }));
        return draft.partners;
      },
      { section: "partners" }
    );
  },

  async updateSiteSettings(
    username: string,
    settings: SiteSettingsRecord,
    summary: string
  ): Promise<SiteSettingsRecord> {
    return mutateDatabase(
      username,
      "update",
      "siteSettings",
      summary,
      (draft) => {
        draft.siteSettings = settings;
        return draft.siteSettings;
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
    return mutateDatabase(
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
      (draft) => {
        if (!Array.isArray(draft.news)) draft.news = [];
        const existingIdx = draft.news.findIndex((n) => n.id === article.id);
        const saved: NewsArticleRecord = {
          ...article,
          createdAt:
            existingIdx >= 0
              ? draft.news[existingIdx].createdAt
              : article.createdAt || now,
          updatedAt: now,
        };
        if (existingIdx >= 0) {
          draft.news[existingIdx] = saved;
        } else {
          const slugConflict = draft.news.some(
            (n) => (n.slug || n.id) === (saved.slug || saved.id) && n.id !== saved.id
          );
          if (slugConflict && saved.slug) {
            saved.slug = `${saved.slug}-${Date.now().toString().slice(-4)}`;
          }
          draft.news.unshift(saved);
        }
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

    return mutateDatabase(
      triggerSource,
      "create",
      "news",
      `Sinkronisasi otomatis ${articles.length} berita SDGs dari itpln.ac.id (${summaryTitles}${suffix})`,
      (draft) => {
        if (!Array.isArray(draft.news)) draft.news = [];
        const existingIds = new Set(draft.news.map((n) => n.id));
        const existingSlugs = new Set(
          draft.news.map((n) => (n.slug || "").toLowerCase()).filter(Boolean)
        );
        const inserted: NewsArticleRecord[] = [];

        for (const item of articles) {
          if (existingIds.has(item.id)) continue;
          const candidate = { ...item };
          if (candidate.slug && existingSlugs.has(candidate.slug.toLowerCase())) {
            candidate.slug = `${candidate.slug.slice(0, 108)}-${Date.now().toString().slice(-4)}`;
          }
          existingIds.add(candidate.id);
          if (candidate.slug) existingSlugs.add(candidate.slug.toLowerCase());
          draft.news.unshift(candidate);
          inserted.push(candidate);
        }

        draft.news.sort(
          (a, b) =>
            b.publishedDate.localeCompare(a.publishedDate) ||
            b.createdAt.localeCompare(a.createdAt)
        );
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
    const deleted = await mutateDatabase(
      username,
      "delete",
      "news",
      `Menghapus berita (ID: ${newsId})`,
      (draft) => {
        if (!Array.isArray(draft.news)) return false;
        const target = draft.news.find((n) => n.id === newsId);
        if (!target) return false;
        removedTitle = target.title;
        draft.news = draft.news.filter((n) => n.id !== newsId);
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
    return mutateDatabase(
      username,
      "update",
      "reports",
      `Menyimpan laporan "${report.title}" (/reports/${report.slug})`,
      (draft) => {
        if (!Array.isArray(draft.reports)) draft.reports = [];
        const existingIdx = draft.reports.findIndex((r) => r.id === report.id);
        const slugConflict = draft.reports.some(
          (r) => r.slug === report.slug && r.id !== report.id
        );
        const finalSlug = slugConflict
          ? `${report.slug}-${Date.now().toString().slice(-4)}`
          : report.slug;
        const saved: SdgReportRecord = {
          ...report,
          slug: finalSlug,
          sortOrder:
            report.sortOrder ||
            (existingIdx >= 0
              ? draft.reports[existingIdx].sortOrder
              : draft.reports.length + 1),
          createdAt:
            existingIdx >= 0
              ? draft.reports[existingIdx].createdAt
              : report.createdAt || now,
          updatedAt: now,
        };
        if (existingIdx >= 0) {
          draft.reports[existingIdx] = saved;
        } else {
          draft.reports.push(saved);
        }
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
    const deleted = await mutateDatabase(
      username,
      "delete",
      "reports",
      `Menghapus laporan SDGs (ID: ${reportId})`,
      (draft) => {
        if (!Array.isArray(draft.reports)) return false;
        const target = draft.reports.find((r) => r.id === reportId);
        if (!target) return false;
        removedTitle = target.title;
        draft.reports = draft.reports.filter((r) => r.id !== reportId);
        return true;
      },
      { section: "reports" }
    );
    return { deleted, title: removedTitle };
  },
};
