import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import {
  jsonResponse,
  requireAdminSession,
  validateReportPayload,
} from "../../../server/validation";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const body = await request.json();
    const parsed = validateReportPayload(body);
    if (!parsed.ok) {
      return jsonResponse({ ok: false, error: parsed.error }, 400);
    }

    const repo = getCmsRepository();
    const saved = await repo.upsertReport(sessionOrRes.username, parsed.data);
    const state = await repo.getPublicState();

    return jsonResponse({
      ok: true,
      version: state.version,
      data: saved,
    });
  } catch {
    return jsonResponse(
      { ok: false, error: "Gagal menyimpan laporan SDGs." },
      400
    );
  }
};

export const DELETE: APIRoute = async ({ url, request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  let reportId = url.searchParams.get("id")?.trim() || "";
  if (!reportId) {
    try {
      const body = (await request.json()) as { id?: unknown };
      if (typeof body.id === "string") reportId = body.id.trim();
    } catch {
      // No JSON body supplied.
    }
  }

  if (!reportId) {
    return jsonResponse(
      { ok: false, error: "ID laporan yang akan dihapus wajib disertakan." },
      400
    );
  }

  const repo = getCmsRepository();
  const result = await repo.deleteReport(sessionOrRes.username, reportId);
  if (!result.deleted) {
    return jsonResponse(
      { ok: false, error: "Laporan tidak ditemukan atau sudah dihapus." },
      404
    );
  }

  const state = await repo.getPublicState();
  return jsonResponse({
    ok: true,
    version: state.version,
    deletedId: reportId,
    title: result.title,
  });
};
