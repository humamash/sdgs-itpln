import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";
import {
  jsonResponse,
  requireAdminSession,
  validateCampusProfilePayload,
  validateHeroSlidesPayload,
  validatePartnersPayload,
  validateSiteSettingsPayload,
  validateStatsPayload,
} from "../../../server/validation";

export const prerender = false;

export const PUT: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const body = (await request.json()) as {
      section?: string;
      payload?: unknown;
    };

    const repo = getCmsRepository();
    const current = await repo.getPublicState();

    switch (body.section) {
      case "heroSlides": {
        const parsed = validateHeroSlidesPayload(body.payload);
        if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, 400);
        const data = await repo.updateHeroSlides(
          sessionOrRes.username,
          parsed.data,
          `Memperbarui Hero Banner Utama (${parsed.data[0].headline})`
        );
        const next = await repo.getPublicState();
        return jsonResponse({ ok: true, version: next.version, data });
      }

      case "campusProfile": {
        const parsed = validateCampusProfilePayload(
          body.payload,
          current.campusProfile
        );
        if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, 400);
        const data = await repo.updateCampusProfile(
          sessionOrRes.username,
          parsed.data,
          `Memperbarui Profil Kampus & Living Lab (${parsed.data.features.length} pilar)`
        );
        const next = await repo.getPublicState();
        return jsonResponse({ ok: true, version: next.version, data });
      }

      case "stats": {
        const parsed = validateStatsPayload(body.payload);
        if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, 400);
        const data = await repo.updateStats(
          sessionOrRes.username,
          parsed.data,
          `Memperbarui ${parsed.data.length} metrik kinerja utama`
        );
        const next = await repo.getPublicState();
        return jsonResponse({ ok: true, version: next.version, data });
      }

      case "partners": {
        const parsed = validatePartnersPayload(body.payload);
        if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, 400);
        const data = await repo.updatePartners(
          sessionOrRes.username,
          parsed.data,
          `Memperbarui daftar ${parsed.data.length} mitra kolaborasi`
        );
        const next = await repo.getPublicState();
        return jsonResponse({ ok: true, version: next.version, data });
      }

      case "siteSettings": {
        const parsed = validateSiteSettingsPayload(
          body.payload,
          current.siteSettings
        );
        if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, 400);
        const data = await repo.updateSiteSettings(
          sessionOrRes.username,
          parsed.data,
          "Memperbarui informasi kontak dan identitas footer web"
        );
        const next = await repo.getPublicState();
        return jsonResponse({ ok: true, version: next.version, data });
      }

      default:
        return jsonResponse(
          { ok: false, error: "Bagian konten yang dikirim tidak dikenali." },
          400
        );
    }
  } catch {
    return jsonResponse(
      { ok: false, error: "Gagal menyimpan pembaruan konten." },
      400
    );
  }
};
