import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import { requireAdminSession } from "../../../server/validation";

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const state = await getCmsRepository().getPublicState();

  return new Response(JSON.stringify(state, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sdgs-itpln-backup.json"',
      "Cache-Control": "no-store",
    },
  });
};
