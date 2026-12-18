import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../../server/db";
import {
  jsonResponse,
  requireAdminSession,
  validateSdgGoalPayload,
} from "../../../../server/validation";

export const prerender = false;

export const PUT: APIRoute = async ({ params, request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const goalNumber = Number(params.id);
  if (!Number.isInteger(goalNumber) || goalNumber < 1 || goalNumber > 17) {
    return jsonResponse(
      { ok: false, error: "Nomor SDG harus antara 1 sampai 17." },
      400
    );
  }

  try {
    const repo = getCmsRepository();
    const existing = await repo.getSdgByNumber(goalNumber);
    if (!existing) {
      return jsonResponse({ ok: false, error: "SDG tidak ditemukan." }, 404);
    }

    const body = await request.json();
    const parsed = validateSdgGoalPayload(body, existing);
    if (!parsed.ok) {
      return jsonResponse({ ok: false, error: parsed.error }, 400);
    }

    const updated = await repo.updateSdgGoal(
      sessionOrRes.username,
      goalNumber,
      parsed.data,
      `Memperbarui SDG ${goalNumber} (${parsed.data.nameId}): ${parsed.data.programs.length} program, ${parsed.data.facilities.length} fasilitas/aksi, ${parsed.data.policies.length} kebijakan`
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
      { ok: false, error: "Gagal menyimpan perubahan data SDG." },
      400
    );
  }
};
