import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import {
  jsonResponse,
  requireAdminSession,
  validateRankingsPayload,
} from "../../../server/validation";

export const prerender = false;

export const PUT: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const body = await request.json();
    const parsed = validateRankingsPayload(body);
    if (!parsed.ok) {
      return jsonResponse({ ok: false, error: parsed.error }, 400);
    }

    const repo = getCmsRepository();
    const updated = await repo.updateRankings(
      sessionOrRes.username,
      parsed.data,
      `Memperbarui peringkat THE Impact (${parsed.data.overallRanks.length} peringkat institusi, ${parsed.data.sdgRanks.length} peringkat SDG unggulan)`
    );

    const state = await repo.getPublicState();
    return jsonResponse({
      ok: true,
      version: state.version,
      updatedAt: state.updatedAt,
      data: updated,
    });
  } catch {
    return jsonResponse(
      { ok: false, error: "Gagal menyimpan data peringkat." },
      400
    );
  }
};
