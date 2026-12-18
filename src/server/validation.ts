import type { AstroCookies } from "astro";
import { getAdminSession, type AdminSessionPayload } from "./auth";
import type {
  CampusProfileRecord,
  FooterContactIcon,
  FooterContactItem,
  HeroSlideRecord,
  NewsArticleRecord,
  PartnerRecord,
  RankingsSectionRecord,
  SdgGoalRecord,
  SdgReportRecord,
  SiteSettingsRecord,
  StatCounterRecord,
} from "./db/types";

export function jsonResponse(
  data: unknown,
  status = 200
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export function requireAdminSession(
  cookies: AstroCookies
): AdminSessionPayload | Response {
  const session = getAdminSession(cookies);
  if (!session) {
    return jsonResponse(
      { ok: false, error: "Sesi admin tidak valid. Silakan login kembali." },
      401
    );
  }
  return session;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asInt(value: unknown, min = 0, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.round(num));
}

function asHex(value: unknown, fallback: string): string {
  const str = asString(value);
  return /^#[0-9a-fA-F]{3,6}$/.test(str) ? str : fallback;
}

function asOptionalUrl(value: unknown): string | undefined {
  const str = asString(value);
  if (!str) return undefined;
  if (
    str.startsWith("https://") ||
    str.startsWith("http://") ||
    str.startsWith("/") ||
    str.startsWith("#")
  ) {
    return str;
  }
  return undefined;
}

export function validateRankingsPayload(
  raw: unknown
): { ok: true; data: RankingsSectionRecord } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format data peringkat tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const overallRaw = Array.isArray(obj.overallRanks) ? obj.overallRanks : [];
  const sdgRaw = Array.isArray(obj.sdgRanks) ? obj.sdgRanks : [];

  if (overallRaw.length === 0) {
    return {
      ok: false,
      error: "Minimal harus ada 1 kartu peringkat institusi.",
    };
  }

  const overallRanks = overallRaw.map((item, idx) => {
    const r = (item || {}) as Record<string, unknown>;
    return {
      id: asString(r.id, `rank-${idx + 1}`),
      title: asString(r.title, "RANK").toUpperCase(),
      targetNumber: asInt(r.targetNumber, 1, 1),
      scope: asString(r.scope, "GLOBAL").toUpperCase(),
      label: asString(r.label, "THE IMPACT RATINGS"),
      bgColor: asHex(r.bgColor, "#00274D"),
      borderColor: asHex(r.borderColor, "#00A3E0"),
      sortOrder: idx + 1,
    };
  });

  const sdgRanks = sdgRaw.map((item, idx) => {
    const r = (item || {}) as Record<string, unknown>;
    const sdgNumber = Math.min(17, Math.max(1, asInt(r.sdgNumber, 1, 1)));
    return {
      id: asString(r.id, `sdg-rank-${Date.now()}-${idx + 1}`),
      sdgNumber,
      title: asString(r.title, `SDG ${sdgNumber}`).toUpperCase(),
      targetNumber: asInt(r.targetNumber, 1, 1),
      scope: asString(r.scope, "GLOBAL").toUpperCase(),
      subtext: asString(r.subtext, `SDG ${sdgNumber}`),
      label: asString(r.label, "Program Unggulan ITPLN"),
      bgColor: asHex(r.bgColor, "#003B73"),
      sortOrder: idx + 1,
    };
  });

  const title = asString(obj.title);
  if (!title) {
    return { ok: false, error: "Judul bagian peringkat wajib diisi." };
  }

  return {
    ok: true,
    data: {
      tag: asString(obj.tag, "KREDIBILITAS & AKUNTABILITAS GLOBAL"),
      tagEn: asString(obj.tagEn, "GLOBAL CREDIBILITY & ACCOUNTABILITY"),
      title,
      titleEn: asString(obj.titleEn, title),
      description: asString(obj.description),
      descriptionEn: asString(obj.descriptionEn),
      sdgSectionEyebrow: asString(obj.sdgSectionEyebrow, "CAPAIAN PER GOAL"),
      sdgSectionTitle: asString(
        obj.sdgSectionTitle,
        "SDG Unggulan Kampus (Top Global Ranks)"
      ),
      sdgSectionDescription: asString(obj.sdgSectionDescription),
      overallRanks,
      sdgRanks,
    },
  };
}

export function validateSdgGoalPayload(
  raw: unknown,
  existing: SdgGoalRecord
): { ok: true; data: SdgGoalRecord } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format data SDG tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const name = asString(obj.name, existing.name);
  const nameId = asString(obj.nameId, existing.nameId);
  const mandate = asString(obj.mandate, existing.mandate);

  if (!name || !nameId || !mandate) {
    return {
      ok: false,
      error: "Nama Inggris, Nama Indonesia, dan deskripsi mandat wajib diisi.",
    };
  }

  const programsRaw = Array.isArray(obj.programs) ? obj.programs : existing.programs;
  const facilitiesRaw = Array.isArray(obj.facilities)
    ? obj.facilities
    : existing.facilities;
  const policiesRaw = Array.isArray(obj.policies) ? obj.policies : existing.policies;

  const programs = programsRaw
    .map((p, idx) => {
      const item = (p || {}) as Record<string, unknown>;
      const highlights = Array.isArray(item.highlights)
        ? item.highlights.map((h) => asString(h)).filter(Boolean)
        : [];
      return {
        id: asString(item.id, `prog-${existing.number}-${Date.now()}-${idx}`),
        title: asString(item.title),
        category: asString(item.category, "Program Kampus"),
        provider: asString(item.provider, "ITPLN"),
        description: asString(item.description),
        highlights,
        sourceUrl: asOptionalUrl(item.sourceUrl),
      };
    })
    .filter((p) => p.title.length > 0);

  const facilities = facilitiesRaw
    .map((f, idx) => {
      const item = (f || {}) as Record<string, unknown>;
      return {
        id: asString(item.id, `fac-${existing.number}-${Date.now()}-${idx}`),
        title: asString(item.title),
        tag: asString(item.tag, "Fasilitas & Aksi"),
        subLabel: asString(item.subLabel),
        description: asString(item.description),
        impact: asString(item.impact),
        sourceUrl: asOptionalUrl(item.sourceUrl),
      };
    })
    .filter((f) => f.title.length > 0);

  const policies = policiesRaw
    .map((pol, idx) => {
      const item = (pol || {}) as Record<string, unknown>;
      return {
        id: asString(item.id, `pol-${existing.number}-${Date.now()}-${idx}`),
        title: asString(item.title),
        description: asString(item.description),
      };
    })
    .filter((pol) => pol.title.length > 0);

  return {
    ok: true,
    data: {
      ...existing,
      name,
      nameId,
      colorHex: asHex(obj.colorHex, existing.colorHex),
      mandate,
      actions: asInt(obj.actions, 0, existing.actions),
      publications: asInt(obj.publications, 0, existing.publications),
      image: asString(obj.image, existing.image) || existing.image,
      icon: asString(obj.icon, existing.icon) || existing.icon,
      priorityFlag: Boolean(obj.priorityFlag),
      unMandateTitle: asString(obj.unMandateTitle, existing.unMandateTitle),
      unMandateDescription: asString(
        obj.unMandateDescription,
        existing.unMandateDescription
      ),
      officialSourceUrl: asOptionalUrl(obj.officialSourceUrl),
      universityProgramSummary: asString(
        obj.universityProgramSummary,
        existing.universityProgramSummary
      ),
      programsEyebrow: asString(obj.programsEyebrow, existing.programsEyebrow),
      programsTitle: asString(obj.programsTitle, existing.programsTitle),
      programsDescription: asString(
        obj.programsDescription,
        existing.programsDescription
      ),
      programs,
      facilitiesEyebrow: asString(
        obj.facilitiesEyebrow,
        existing.facilitiesEyebrow
      ),
      facilitiesTitle: asString(obj.facilitiesTitle, existing.facilitiesTitle),
      facilitiesDescription: asString(
        obj.facilitiesDescription,
        existing.facilitiesDescription
      ),
      facilities,
      policiesEyebrow: asString(obj.policiesEyebrow, existing.policiesEyebrow),
      policiesTitle: asString(obj.policiesTitle, existing.policiesTitle),
      policies,
    },
  };
}

export function validateHeroSlidesPayload(
  raw: unknown
): { ok: true; data: HeroSlideRecord[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Minimal harus ada 1 banner hero." };
  }
  const slides = raw
    .map((item, idx) => {
      const s = (item || {}) as Record<string, unknown>;
      const category = asString(s.category);
      const ctaText = asString(s.ctaText);
      const headline = asString(s.headline);
      const subheadline = asString(s.subheadline);
      return {
        id: asString(s.id, idx === 0 ? "hero-main" : `slide-${Date.now()}-${idx + 1}`),
        category,
        categoryEn: asString(s.categoryEn, category),
        headline,
        headlineEn: asString(s.headlineEn, headline),
        subheadline,
        subheadlineEn: asString(s.subheadlineEn, subheadline),
        ctaText,
        ctaTextEn: asString(s.ctaTextEn, ctaText),
        ctaUrl: asOptionalUrl(s.ctaUrl) || "",
        secondaryCtaText: asString(s.secondaryCtaText),
        secondaryCtaTextEn: asString(s.secondaryCtaTextEn),
        secondaryCtaUrl: asOptionalUrl(s.secondaryCtaUrl) || "",
        image: asString(s.image, "/images/gedung-itpln.jpg"),
        sortOrder: idx + 1,
      };
    })
    .filter((s) => s.headline.length > 0);

  if (slides.length === 0) {
    return { ok: false, error: "Judul utama Hero Banner tidak boleh kosong." };
  }
  return { ok: true, data: slides };
}

export function validateCampusProfilePayload(
  raw: unknown,
  existing: CampusProfileRecord
): { ok: true; data: CampusProfileRecord } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format data profil kampus tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const title = asString(obj.title);
  if (!title) {
    return { ok: false, error: "Judul profil kampus wajib diisi." };
  }
  const featuresRaw = Array.isArray(obj.features) ? obj.features : existing.features;
  return {
    ok: true,
    data: {
      tag: asString(obj.tag, existing.tag),
      tagEn: asString(obj.tagEn, existing.tagEn),
      title,
      titleEn: asString(obj.titleEn, title),
      description: asString(obj.description, existing.description),
      descriptionEn: asString(obj.descriptionEn, existing.descriptionEn),
      image: asString(obj.image, existing.image) || existing.image,
      imageAlt: asString(obj.imageAlt, existing.imageAlt),
      captionPrefix: asString(obj.captionPrefix, existing.captionPrefix),
      captionPrefixEn: asString(obj.captionPrefixEn, existing.captionPrefixEn),
      captionText: asString(obj.captionText, existing.captionText),
      captionTextEn: asString(obj.captionTextEn, existing.captionTextEn),
      ctaLabel: asString(obj.ctaLabel, existing.ctaLabel),
      ctaLabelEn: asString(obj.ctaLabelEn, existing.ctaLabelEn),
      features: featuresRaw.map((f, idx) => {
        const item = (f || {}) as Record<string, unknown>;
        return {
          id: asString(item.id, `feat-${idx + 1}`),
          title: asString(item.title),
          titleEn: asString(item.titleEn, asString(item.title)),
          description: asString(item.description),
          descriptionEn: asString(item.descriptionEn, asString(item.description)),
        };
      }),
    },
  };
}

export function validateStatsPayload(
  raw: unknown
): { ok: true; data: StatCounterRecord[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Minimal harus ada 1 kartu metrik kinerja." };
  }
  const stats = raw
    .map((item, idx) => {
      const s = (item || {}) as Record<string, unknown>;
      return {
        id: asString(s.id, `stat-${Date.now()}-${idx + 1}`),
        target: asInt(s.target, 0, 0),
        suffix: asString(s.suffix),
        title: asString(s.title),
        titleEn: asString(s.titleEn, asString(s.title)),
        subtitle: asString(s.subtitle),
        subtitleEn: asString(s.subtitleEn, asString(s.subtitle)),
        sortOrder: idx + 1,
      };
    })
    .filter((s) => s.title.length > 0);

  if (stats.length === 0) {
    return { ok: false, error: "Judul metrik tidak boleh kosong." };
  }
  return { ok: true, data: stats };
}

export function validatePartnersPayload(
  raw: unknown
): { ok: true; data: PartnerRecord[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Minimal harus ada 1 mitra kolaborasi." };
  }
  const partners = raw
    .map((item, idx) => {
      const p = (item || {}) as Record<string, unknown>;
      const name = asString(p.name);
      return {
        id: asString(p.id, `partner-${Date.now()}-${idx + 1}`),
        name,
        shortName: asString(p.shortName, name.slice(0, 4).toUpperCase()),
        category: asString(p.category, "Mitra Strategis"),
        accentColor: asHex(p.accentColor, "#003B73"),
        logo: asOptionalUrl(p.logo),
        websiteUrl: asOptionalUrl(p.websiteUrl) || "https://itpln.ac.id",
        sortOrder: idx + 1,
      };
    })
    .filter((p) => p.name.length > 0);

  if (partners.length === 0) {
    return { ok: false, error: "Nama mitra tidak boleh kosong." };
  }
  return { ok: true, data: partners };
}

function asOptionalContactHref(value: unknown): string | undefined {
  const str = asString(value);
  if (!str) return undefined;
  if (
    str.startsWith("https://") ||
    str.startsWith("http://") ||
    str.startsWith("mailto:") ||
    str.startsWith("tel:") ||
    str.startsWith("/") ||
    str.startsWith("#")
  ) {
    return str;
  }
  return undefined;
}

const VALID_FOOTER_ICONS = new Set<FooterContactIcon>([
  "info",
  "phone",
  "mail",
  "location",
  "globe",
  "chat",
]);

export function validateSiteSettingsPayload(
  raw: unknown,
  existing: SiteSettingsRecord
): { ok: true; data: SiteSettingsRecord } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format pengaturan situs tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const email = asString(obj.email, existing.email);
  if (email && !email.includes("@")) {
    return { ok: false, error: "Format email kontak tidak valid." };
  }
  const accreditations = Array.isArray(obj.accreditations)
    ? obj.accreditations.map((a) => asString(a)).filter(Boolean)
    : existing.accreditations;

  const extraContacts: FooterContactItem[] = Array.isArray(obj.extraContacts)
    ? obj.extraContacts
        .map((item, idx): FooterContactItem | null => {
          const entry = (item || {}) as Record<string, unknown>;
          const label = asString(entry.label);
          const value = asString(entry.value);
          if (!label && !value) return null;
          const rawIcon = asString(entry.icon, "info") as FooterContactIcon;
          const icon: FooterContactIcon = VALID_FOOTER_ICONS.has(rawIcon)
            ? rawIcon
            : "info";
          const href = asOptionalContactHref(entry.href);
          return {
            id: asString(entry.id, `contact-${Date.now()}-${idx + 1}`),
            label,
            value,
            ...(href ? { href } : {}),
            icon,
          };
        })
        .filter((x): x is FooterContactItem => x !== null)
    : existing.extraContacts || [];

  return {
    ok: true,
    data: {
      institutionName: asString(obj.institutionName, existing.institutionName),
      institutionNameEn: asString(
        obj.institutionNameEn,
        existing.institutionNameEn
      ),
      brandTitle: asString(obj.brandTitle, existing.brandTitle),
      brandAccent: asString(obj.brandAccent, existing.brandAccent),
      campusTitle: asString(obj.campusTitle, existing.campusTitle),
      campusAddress: asString(obj.campusAddress, existing.campusAddress),
      campusAddressEn: asString(obj.campusAddressEn, existing.campusAddressEn),
      secondCampusTitle: asString(obj.secondCampusTitle, existing.secondCampusTitle || ""),
      secondCampusTitleEn: asString(obj.secondCampusTitleEn, existing.secondCampusTitleEn || ""),
      secondCampusAddress: asString(obj.secondCampusAddress, existing.secondCampusAddress || ""),
      secondCampusAddressEn: asString(obj.secondCampusAddressEn, existing.secondCampusAddressEn || ""),
      secondCampusPhone: asString(obj.secondCampusPhone, existing.secondCampusPhone || ""),
      secondCampusEmail: asString(obj.secondCampusEmail, existing.secondCampusEmail || ""),
      secondCampusPrograms: Array.isArray(obj.secondCampusPrograms)
        ? obj.secondCampusPrograms.map((s) => asString(s)).filter(Boolean)
        : existing.secondCampusPrograms,
      email,
      phone: typeof obj.phone === "string" ? obj.phone.trim() : existing.phone,
      fax: typeof obj.fax === "string" ? obj.fax.trim() : existing.fax || "",
      extraContacts,
      heroLogo:
        asOptionalUrl(obj.heroLogo) ||
        existing.heroLogo ||
        "/images/logo-sdgs-center-itpln.png",
      navbarLogo:
        asOptionalUrl(obj.navbarLogo) ||
        existing.navbarLogo ||
        "/images/logo-sdgs-center-itpln.png",
      faviconLogo:
        asOptionalUrl(obj.faviconLogo) ||
        existing.faviconLogo ||
        "/images/logo-sdgs-center-itpln.png",
      footerLogo:
        asOptionalUrl(obj.footerLogo) ||
        existing.footerLogo ||
        "/images/logo-sdgs-center-itpln.png",
      footerStrip: asString(obj.footerStrip, existing.footerStrip),
      footerStripEn: asString(obj.footerStripEn, existing.footerStripEn),
      footerDescription: asString(
        obj.footerDescription,
        existing.footerDescription
      ),
      accreditations,
    },
  };
}

export function validateNewsArticlePayload(
  raw: unknown
):
  | {
      ok: true;
      data: Omit<NewsArticleRecord, "createdAt" | "updatedAt">;
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format data berita tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const title = asString(obj.title);
  const summary = asString(obj.summary);
  const content = asString(obj.content, summary);

  if (!title) {
    return { ok: false, error: "Judul berita wajib diisi." };
  }
  if (!summary) {
    return { ok: false, error: "Ringkasan berita wajib diisi." };
  }

  const sdgRaw = Array.isArray(obj.sdgNumbers) ? obj.sdgNumbers : [];
  const sdgNumbers = Array.from(
    new Set(
      sdgRaw
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 17)
    )
  ).sort((a, b) => a - b);

  const showOnRankings = Boolean(obj.showOnRankings);

  const rawDate = asString(obj.publishedDate);
  const publishedDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
    ? rawDate
    : new Date().toISOString().slice(0, 10);

  const rawSlugSource = asString(obj.slug) || title;
  const slug =
    rawSlugSource
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || `news-${Date.now()}`;

  const galleryImages = Array.isArray(obj.galleryImages)
    ? obj.galleryImages
        .map((img) => asOptionalUrl(img))
        .filter((img): img is string => Boolean(img))
    : [];

  const tags = Array.isArray(obj.tags)
    ? Array.from(new Set(obj.tags.map((t) => asString(t)).filter(Boolean)))
    : [];

  return {
    ok: true,
    data: {
      id: asString(obj.id, `news-${Date.now()}`),
      slug,
      title,
      category: asString(obj.category, "Berita SDGs"),
      summary,
      content: content || summary,
      publishedDate,
      author: asString(obj.author, "SDGs Center ITPLN"),
      image: asOptionalUrl(obj.image) || "",
      galleryImages,
      tags,
      sourceUrl: asOptionalUrl(obj.sourceUrl),
      sdgNumbers,
      showOnRankings,
    },
  };
}

export function validateReportPayload(
  raw: unknown
):
  | {
      ok: true;
      data: Omit<SdgReportRecord, "createdAt" | "updatedAt">;
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Format data laporan tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const title = asString(obj.title);
  const summary = asString(obj.summary);
  if (!title) {
    return { ok: false, error: "Judul laporan wajib diisi." };
  }
  if (!summary) {
    return { ok: false, error: "Ringkasan laporan wajib diisi." };
  }

  const parsedYear = Number(obj.year);
  const year =
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : new Date().getFullYear();

  const rawSlug = asString(obj.slug, String(year))
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const slug = rawSlug || String(year);

  const sdgRaw = Array.isArray(obj.sdgNumbers) ? obj.sdgNumbers : [];
  const sdgNumbers = Array.from(
    new Set(
      sdgRaw
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 17)
    )
  ).sort((a, b) => a - b);

  const highlights = Array.isArray(obj.highlights)
    ? obj.highlights.map((h) => asString(h)).filter(Boolean)
    : [];

  const pageCountNum = Number(obj.pageCount);
  const pageCount =
    Number.isInteger(pageCountNum) && pageCountNum > 0 && pageCountNum <= 5000
      ? pageCountNum
      : undefined;

  const fileSizeLabel = asString(obj.fileSizeLabel) || undefined;

  const chaptersRaw = Array.isArray(obj.chapters) ? obj.chapters : [];
  const chapters = chaptersRaw
    .map((ch) => {
      const c = (ch || {}) as Record<string, unknown>;
      const chTitle = asString(c.title);
      const chPage = Number(c.page);
      const chSdg = Number(c.sdgNumber);
      if (!chTitle || !Number.isInteger(chPage) || chPage < 1) return null;
      return {
        title: chTitle,
        page: chPage,
        ...(Number.isInteger(chSdg) && chSdg >= 1 && chSdg <= 17
          ? { sdgNumber: chSdg }
          : {}),
      };
    })
    .filter(
      (c): c is { title: string; page: number; sdgNumber?: number } => c !== null
    );

  const rawDate = asString(obj.publishedDate);
  const publishedDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
    ? rawDate
    : `${year}-12-15`;

  const sortOrderNum = Number(obj.sortOrder);

  const previewImages = Array.isArray(obj.previewImages)
    ? obj.previewImages
        .map((img) => asOptionalUrl(img))
        .filter((img): img is string => Boolean(img))
    : [];

  return {
    ok: true,
    data: {
      id: asString(obj.id, `report-${Date.now()}`),
      slug,
      year,
      title,
      subtitle: asString(obj.subtitle),
      theme: asString(obj.theme, `Laporan Tahunan ${year}`),
      summary,
      content: asString(obj.content, summary),
      highlights,
      publishedDate,
      author: asString(obj.author, "SDGs Center Institut Teknologi PLN"),
      coverImage: asOptionalUrl(obj.coverImage) || "/images/gedung-itpln.jpg",
      ...(previewImages.length > 0 ? { previewImages } : {}),
      documentUrl: asOptionalUrl(obj.documentUrl),
      ...(pageCount ? { pageCount } : {}),
      ...(fileSizeLabel ? { fileSizeLabel } : {}),
      ...(chapters.length > 0 ? { chapters } : {}),
      sdgNumbers,
      sortOrder: Number.isFinite(sortOrderNum) && sortOrderNum > 0 ? sortOrderNum : 0,
    },
  };
}
