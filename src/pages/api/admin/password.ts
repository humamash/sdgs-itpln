import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import { jsonResponse, requireAdminSession } from "../../../server/validation";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const body = (await request.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    };

    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    const result = await getCmsRepository().changeAdminPassword(
      sessionOrRes.username,
      currentPassword,
      newPassword
    );

    if (!result.ok) {
      return jsonResponse(
        { ok: false, error: result.error || "Gagal memperbarui password." },
        400
      );
    }

    return jsonResponse({
      ok: true,
      message: "Password admin berhasil diperbarui.",
    });
  } catch {
    return jsonResponse(
      { ok: false, error: "Permintaan perubahan password tidak valid." },
      400
    );
  }
};
