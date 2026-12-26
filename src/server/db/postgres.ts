import { Pool, type PoolClient } from "pg";
import { createInitialSeedDatabase } from "./seed";
import type { CmsDatabase } from "./types";

const GLOBAL_PG_KEY = "__itplnSdgsPgState";

interface PgGlobalState {
  pool: Pool | null;
  connectionString: string;
  initPromise: Promise<void> | null;
  initialized: boolean;
}

function getPgState(): PgGlobalState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_PG_KEY]) {
    g[GLOBAL_PG_KEY] = {
      pool: null,
      connectionString: "",
      initPromise: null,
      initialized: false,
    } satisfies PgGlobalState;
  }
  return g[GLOBAL_PG_KEY] as PgGlobalState;
}

export function getPostgresConnectionString(): string {
  const raw =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    "";
  return raw.trim();
}

export function isPostgresConfigured(): boolean {
  const driver = (process.env.DB_DRIVER || "").trim().toLowerCase();
  if (driver === "local") return false;
  const conn = getPostgresConnectionString();
  if (!conn) return false;
  return driver === "postgres" || driver === "postgresql" || driver === "";
}

export function getPostgresSafeInfo(): {
  host: string;
  port: number;
  database: string;
  user: string;
  ssl: boolean;
} | null {
  const conn = getPostgresConnectionString();
  if (!conn) return null;
  try {
    const parsed = new URL(conn);
    return {
      host: parsed.hostname || "-",
      port: Number(parsed.port || "5432"),
      database: (parsed.pathname || "/").replace(/^\/+/, "") || "postgres",
      user: decodeURIComponent(parsed.username || "-"),
      ssl: shouldUseSsl(conn),
    };
  } catch {
    return null;
  }
}

function shouldUseSsl(connectionString: string): boolean {
  try {
    const parsed = new URL(connectionString);
    const sslMode = (parsed.searchParams.get("sslmode") || "").toLowerCase();
    if (sslMode === "disable") return false;
    if (
      sslMode === "require" ||
      sslMode === "verify-full" ||
      sslMode === "verify-ca" ||
      sslMode === "prefer"
    ) {
      return true;
    }
    const host = parsed.hostname.toLowerCase();
    return host !== "localhost" && host !== "127.0.0.1" && host !== "::1";
  } catch {
    return false;
  }
}

export function getPgPool(): Pool {
  const conn = getPostgresConnectionString();
  if (!conn) {
    throw new Error(
      "DATABASE_URL belum diatur. Tambahkan connection string PostgreSQL (Neon / Supabase) di .env atau Environment Variables Vercel."
    );
  }
  const state = getPgState();
  if (!state.pool || state.connectionString !== conn) {
    if (state.pool) {
      void state.pool.end().catch(() => undefined);
    }
    state.pool = new Pool({
      connectionString: conn,
      ssl: shouldUseSsl(conn) ? { rejectUnauthorized: false } : undefined,
      max: Number(process.env.PG_POOL_MAX || "5"),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    state.connectionString = conn;
    state.initialized = false;
    state.initPromise = null;
  }
  return state.pool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS cms_meta (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  version BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_sections (
  section_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sdg_goals (
  goal_number SMALLINT PRIMARY KEY CHECK (goal_number BETWEEN 1 AND 17),
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  name_id TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  is_dark_text BOOLEAN NOT NULL DEFAULT FALSE,
  actions INTEGER NOT NULL DEFAULT 0,
  publications INTEGER NOT NULL DEFAULT 0,
  priority_flag BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS news_articles (
  id TEXT PRIMARY KEY,
  slug TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  published_date TEXT NOT NULL DEFAULT '',
  show_on_rankings BOOLEAN NOT NULL DEFAULT FALSE,
  sdg_numbers JSONB NOT NULL DEFAULT '[]'::jsonb,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_articles_published_date
  ON news_articles (published_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_news_articles_slug
  ON news_articles (LOWER(slug));

CREATE TABLE IF NOT EXISTS sdg_reports (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  year INTEGER NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sdg_reports_year_sort
  ON sdg_reports (year ASC, sort_order ASC);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  action TEXT NOT NULL,
  section TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON audit_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS uploaded_files (
  folder TEXT NOT NULL,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  content BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (folder, filename)
);
`;

async function seedIfEmpty(client: PoolClient): Promise<void> {
  const metaCheck = await client.query<{ cnt: string }>(
    "SELECT COUNT(*)::text AS cnt FROM cms_meta"
  );
  const adminCheck = await client.query<{ cnt: string }>(
    "SELECT COUNT(*)::text AS cnt FROM admin_users"
  );
  const goalCheck = await client.query<{ cnt: string }>(
    "SELECT COUNT(*)::text AS cnt FROM sdg_goals"
  );
  const reportCheck = await client.query<{ cnt: string }>(
    "SELECT COUNT(*)::text AS cnt FROM sdg_reports"
  );

  const needsCoreSeed =
    Number(metaCheck.rows[0]?.cnt || 0) === 0 ||
    Number(goalCheck.rows[0]?.cnt || 0) === 0;
  const needsAdminSeed = Number(adminCheck.rows[0]?.cnt || 0) === 0;
  const needsReportsSeed = Number(reportCheck.rows[0]?.cnt || 0) === 0;

  if (!needsCoreSeed && !needsAdminSeed && !needsReportsSeed) return;

  const seed: CmsDatabase = createInitialSeedDatabase();
  const now = new Date().toISOString();

  await client.query(
    `INSERT INTO cms_meta (id, version, updated_at)
     VALUES (1, $1, $2)
     ON CONFLICT (id) DO NOTHING`,
    [seed.version || 1, seed.updatedAt || now]
  );

  if (needsAdminSeed) {
    for (const user of seed.adminUsers) {
      await client.query(
        `INSERT INTO admin_users (id, username, display_name, password_hash, role, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (username) DO NOTHING`,
        [
          user.id,
          user.username,
          user.displayName,
          user.passwordHash,
          user.role,
          user.updatedAt || now,
        ]
      );
    }
  }

  if (needsCoreSeed) {
    const sections: Array<[string, unknown]> = [
      ["siteSettings", seed.siteSettings],
      ["heroSlides", seed.heroSlides],
      ["campusProfile", seed.campusProfile],
      ["rankings", seed.rankings],
      ["stats", seed.stats],
      ["partners", seed.partners],
    ];
    for (const [key, payload] of sections) {
      await client.query(
        `INSERT INTO cms_sections (section_key, payload, updated_at)
         VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (section_key) DO NOTHING`,
        [key, JSON.stringify(payload), now]
      );
    }

    for (const goal of seed.sdgGoals) {
      await client.query(
        `INSERT INTO sdg_goals
           (goal_number, code, name, name_id, color_hex, is_dark_text, actions, publications, priority_flag, payload, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
         ON CONFLICT (goal_number) DO NOTHING`,
        [
          goal.number,
          goal.code,
          goal.name,
          goal.nameId,
          goal.colorHex,
          Boolean(goal.isDarkText),
          goal.actions,
          goal.publications,
          Boolean(goal.priorityFlag),
          JSON.stringify(goal),
          goal.updatedAt || now,
        ]
      );
    }

    for (const article of seed.news || []) {
      await client.query(
        `INSERT INTO news_articles
           (id, slug, title, category, published_date, show_on_rankings, sdg_numbers, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)
         ON CONFLICT (id) DO NOTHING`,
        [
          article.id,
          article.slug || null,
          article.title,
          article.category || "",
          article.publishedDate || "",
          Boolean(article.showOnRankings),
          JSON.stringify(article.sdgNumbers || []),
          JSON.stringify(article),
          article.createdAt || now,
          article.updatedAt || now,
        ]
      );
    }
  }

  if (needsReportsSeed) {
    for (const report of seed.reports || []) {
      await client.query(
        `INSERT INTO sdg_reports
           (id, slug, year, title, sort_order, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [
          report.id,
          report.slug,
          report.year,
          report.title,
          report.sortOrder || 0,
          JSON.stringify(report),
          report.createdAt || now,
          report.updatedAt || now,
        ]
      );
    }
  }
}

export async function ensurePostgresInitialized(): Promise<void> {
  const pool = getPgPool();
  const state = getPgState();
  if (state.initialized) return;
  if (state.initPromise) return state.initPromise;

  state.initPromise = (async () => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // Prevent concurrent serverless cold-starts from colliding during DDL/seeding
      await client.query("SELECT pg_advisory_xact_lock(73401928)");
      await client.query(SCHEMA_SQL);
      await seedIfEmpty(client);
      await client.query("COMMIT");
      state.initialized = true;
    } catch (err) {
      await client.query("ROLLBACK").catch(() => undefined);
      state.initPromise = null;
      throw err;
    } finally {
      client.release();
    }
  })();

  return state.initPromise;
}

export async function withPgClient<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  await ensurePostgresInitialized();
  const pool = getPgPool();
  const client = await pool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

/** Run independent read queries truly in parallel on separate pooled
 * connections. Promise.all on a single PoolClient is queued serially by pg,
 * which multiplies cross-region round-trip latency. */
export async function withPgPool<T>(
  fn: (pool: Pool) => Promise<T>
): Promise<T> {
  await ensurePostgresInitialized();
  return fn(getPgPool());
}
