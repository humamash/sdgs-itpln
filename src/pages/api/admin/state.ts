import type { APIRoute } from "astro";
import { getCmsRepository, getDatabaseConfigStatus } from "../../../server/db";
import { jsonResponse, requireAdminSession } from "../../../server/validation";

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const repo = getCmsRepository();
  const db = await repo.getFullDatabase();

  return jsonResponse({
    ok: true,
    user: {
      username: sessionOrRes.username,
      displayName: sessionOrRes.displayName,
    },
    dbStatus: getDatabaseConfigStatus(),
    state: {
      version: db.version,
      updatedAt: db.updatedAt,
      siteSettings: db.siteSettings,
      heroSlides: db.heroSlides,
      campusProfile: db.campusProfile,
      rankings: db.rankings,
      stats: db.stats,
      partners: db.partners,
      sdgGoals: db.sdgGoals,
      news: [...(db.news || [])].sort(
        (a, b) =>
          b.publishedDate.localeCompare(a.publishedDate) ||
          b.createdAt.localeCompare(a.createdAt)
      ),
      reports: [...(db.reports || [])].sort(
        (a, b) => a.year - b.year || a.sortOrder - b.sortOrder
      ),
      auditLogs: db.auditLogs,
    },
  });
};
