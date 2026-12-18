import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import { buildMySqlMigrationSql } from "../../../server/db/sqlExport";
import { requireAdminSession } from "../../../server/validation";

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const db = await getCmsRepository().getFullDatabase();
  const sql = buildMySqlMigrationSql(db);

  return new Response(sql, {
    status: 200,
    headers: {
      "Content-Type": "application/sql; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sdgs-itpln-mysql.sql"',
      "Cache-Control": "no-store",
    },
  });
};
