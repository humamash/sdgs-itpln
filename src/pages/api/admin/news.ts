import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import {
  jsonResponse,
  requireAdminSession,
  validateNewsArticlePayload,
} from "../../../server/validation";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const body = await request.json();
    const parsed = validateNewsArticlePayload(body);
    if (!parsed.ok) {
      return jsonResponse({ ok: false, error: parsed.error }, 400);
    }

    const repo = getCmsRepository();
    const saved = await repo.upsertNewsArticle(sessionOrRes.username, parsed.data);
    const state = await repo.getPublicState();

    return jsonResponse({
      ok: true,
      version: state.version,
      data: saved,
    });
  } catch {
    return jsonResponse(
      { ok: false, error: "Gagal menyimpan berita." },
      400
    );
  }
};

export const DELETE: APIRoute = async ({ url, request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  let newsId = url.searchParams.get("id")?.trim() || "";
  if (!newsId) {
    try {
      const body = (await request.json()) as { id?: unknown };
      if (typeof body.id === "string") newsId = body.id.trim();
    } catch {
      // No JSON body supplied.
    }
  }

  if (!newsId) {
    return jsonResponse(
      { ok: false, error: "ID berita yang akan dihapus wajib disertakan." },
      400
    );
  }

  const repo = getCmsRepository();
  const result = await repo.deleteNewsArticle(sessionOrRes.username, newsId);
  if (!result.deleted) {
    return jsonResponse(
      { ok: false, error: "Berita tidak ditemukan atau sudah terhapus." },
      404
    );
  }

  const state = await repo.getPublicState();
  return jsonResponse({
    ok: true,
    version: state.version,
    deletedId: newsId,
  });
};
