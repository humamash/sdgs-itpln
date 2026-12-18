/**
 * SDGs Center ITPLN - Multi-Language Translation Engine (ID / EN)
 * Deterministic, flicker-free bilingual engine covering Home, SDGs, News, Reports, and Detail pages.
 */

export type LangCode = "id" | "en";

export const DICTIONARY: Record<LangCode, Record<string, string>> = {
  id: {
    // Navigation
    "nav.institution": "Institut Teknologi PLN",
    "nav.sdgscenter": "SDGs Center",
    "nav.home": "Home",
    "nav.sdgs": "SDGs",
    "nav.news": "News",
    "nav.reports": "Reports",
    "nav.contact": "Contact Us",
    "nav.allReports": "Semua Arsip Laporan",
    "nav.loginAdmin": "Login Admin",
    "nav.dashboardAdmin": "Dashboard Admin",
    "nav.menu": "Menu",
    "nav.langLabel": "Bahasa:",
    "hero.cta.explore": "Jelajahi 17 SDGs",
    "hero.cta.news": "Berita & Aksi SDGs",
    "contact.placeholder.name": "Nama lengkap Anda",
    "contact.placeholder.email": "nama@instansi.ac.id",
    "contact.placeholder.subject": "Contoh: Kolaborasi Riset Energi Bersih / Kemitraan SDGs",
    "contact.placeholder.message": "Tuliskan pesan atau rencana kolaborasi Anda...",

    // Top SDG Highlights
    "topSdg.eyebrow": "CAPAIAN PER TUJUAN",
    "topSdg.title": "SDG Unggulan Kampus (Peringkat Global Terbaik)",
    "topSdg.desc":
      "Skor capaian tertinggi yang mencerminkan mandat ITPLN dalam transisi energi bersih dan inklusi sosial.",
    "topSdg.detailPrefix": "Detail SDG",

    // Campus Profile
    "campus.tag": "KAMPUS TERPADU & LIVING LAB KEBERLANJUTAN",
    "campus.title": "Pusat Pendidikan & Riset Transisi Energi Terdepan",
    "campus.desc":
      "Berpusat di kampus Menara PLN Duri Kosambi, Jakarta Barat, SDGs Center Institut Teknologi PLN mengintegrasikan tridharma perguruan tinggi dengan agenda transisi energi nasional dan percepatan pencapaian 17 Sasaran Pembangunan Berkelanjutan (SDGs) PBB.",
    "campus.caption.prefix": "Dokumentasi:",
    "campus.btn.sdgs": "LIHAT 17 SASARAN SDGS",
    "campus.btn.rankings": "CAPAIAN THE IMPACT",

    // THE Impact Rankings
    "rankings.tag": "KREDIBILITAS & AKUNTABILITAS GLOBAL",
    "rankings.title": "Capaian THE Impact Rankings ITPLN",
    "rankings.desc":
      "Penilaian independen Times Higher Education (THE) Impact Rankings membuktikan komitmen nyata ITPLN dalam hilirisasi riset, tata kelola ramah lingkungan, dan kontribusi tridharma terhadap 17 Sasaran Pembangunan Berkelanjutan.",
    "rankings.newsEyebrow": "BERITA & PUBLIKASI PERINGKAT",
    "rankings.newsTitle": "Rilis Berita THE Impact Rankings ITPLN",
    "rankings.newsDesc":
      "Dokumentasi terbaru capaian pemeringkatan dan publikasi resmi institusi.",
    "rankings.readNews": "Baca Berita →",

    // Partners
    "partners.tag": "JARINGAN KOLABORASI",
    "partners.title": "Mitra Kolaborasi Strategis Transisi Energi & SDGs",
    "partners.desc":
      "Sinergi erat bersama BUMN ketenagalistrikan, kementerian teknis, pemerintah daerah, dan institusi akademik internasional.",
    "partners.hint":
      "Arahkan kursor atau fokus keyboard pada kartu mitra untuk menjeda dan membuka tautan resmi.",
    "partners.pause": "Jeda Marquee Mitra",
    "partners.resume": "Putar Marquee Mitra",

    // SDGs Catalog Grid & Cards
    "grid.tag": "KATALOG 17 SASARAN PBB",
    "grid.title": "17 Sasaran Pembangunan Berkelanjutan ITPLN",
    "grid.desc":
      "Pilih dan jelajahi implementasi terperinci, target capaian, inovasi teknologi, serta bukti aksi sivitas akademika ITPLN di setiap sasaran.",
    "grid.filter.all": "Semua (17)",
    "grid.filter.flagship": "Unggulan ITPLN (3)",
    "grid.filter.energy": "Energi & Iklim (5)",
    "grid.filter.social": "Sosial & Edukasi (6)",
    "grid.filter.governance": "Tata Kelola (6)",
    "grid.banner.eyebrow": "INISIATIF PERSERIKATAN BANGSA-BANGSA",
    "grid.banner.title": "TUJUAN PEMBANGUNAN BERKELANJUTAN",
    "grid.banner.desc":
      "17 Sasaran Global terintegrasi untuk mengakhiri kemiskinan, melindungi bumi, dan memastikan kemakmuran bagi seluruh umat manusia pada tahun 2030.",
    "grid.footnote":
      "Setiap inisiatif dirancang selaras dengan target Tujuan Pembangunan Berkelanjutan Bappenas RI dan standar pelaporan Times Higher Education (THE) Impact Rankings.",
    "grid.card.actions": "Aksi Nyata",
    "grid.card.publications": "Publikasi",
    "grid.card.btn": "Lihat Program & Capaian",
    "grid.card.flagship": "Unggulan ITPLN",

    // SDG Detail Pages
    "detail.back": "Kembali ke Katalog 17 SDGs",
    "detail.summaryTitle": "Ringkasan Capaian Kampus",
    "detail.actionsLabel": "Aksi & Pengabdian",
    "detail.publicationsLabel": "Publikasi Riset",
    "detail.officialDoc": "Dokumentasi Resmi SDGs Center ITPLN",
    "detail.campusFocus": "Fokus Program ITPLN:",
    "detail.keyHighlights": "Poin Utama:",
    "detail.sourceLabel": "Sumber:",
    "detail.impactLabel": "Dampak & Capaian:",
    "detail.newsEyebrow": "BERITA & DOKUMENTASI KEGIATAN",
    "detail.newsDesc":
      "Kabar terbaru, publikasi kegiatan, serta capaian implementasi yang dikelola melalui Dashboard Admin SDGs Center ITPLN.",
    "detail.readNews": "Baca Berita →",

    // News Portal & Detail
    "news.eyebrow": "INSPIRASI & KABAR KEBERLANJUTAN KAMPUS",
    "news.title": "Cerita, Inovasi & Aksi Nyata SDGs ITPLN",
    "news.desc":
      "Ikuti perjalanan transisi energi bersih, terobosan riset mahasiswa, program beasiswa inklusif, hingga kolaborasi global sivitas akademika Institut Teknologi PLN untuk masa depan yang lebih hijau dan berkelanjutan.",
    "news.reportsBtn": "Arsip Laporan SDGs",
    "news.searchLabel": "Cari Berita",
    "news.searchPlaceholder": "Cari judul, topik SDG, atau kegiatan...",
    "news.topicsTitle": "Topik & 17 SDGs",
    "news.archivesTitle": "Arsip Bulanan",
    "news.reportsTitle": "Laporan Tahunan SDGs",
    "news.all": "Semua",
    "news.modalEyebrow": "SDGs Center ITPLN • Pratinjau Cepat",
    "news.modalClose": "Tutup",
    "news.detail.authorLabel": "Penulis:",
    "news.detail.dateLabel": "Tanggal:",
    "news.detail.publishedBy": "Dipublikasikan Oleh",
    "news.detail.back": "Kembali ke Portal Berita",
    "news.detail.relatedSdgs": "Kategori SDGs Terkait",
    "news.detail.moreNews": "Berita Lainnya",
    "news.detail.gallery": "Dokumentasi Foto",
    "news.detail.pdfBadge": "Dokumen Lampiran PDF",
    "news.detail.pdfBtn": "Buka / Unduh PDF →",
    "news.detail.readShort": "Baca →",

    // Reports Index & Detail
    "reports.eyebrow": "DOKUMENTASI KEBERLANJUTAN RESMI",
    "reports.title": "Laporan Tahunan SDGs",
    "reports.desc":
      "Dokumentasi tahunan capaian, evidensi program, dan kontribusi nyata Institut Teknologi PLN terhadap 17 Tujuan Pembangunan Berkelanjutan PBB. Tersedia dalam mode baca interaktif terproteksi langsung di website ini.",
    "reports.newsBtn": "Portal Berita SDGs",
    "reports.protectedModeBadge": "Mode Baca Terproteksi",
    "reports.protectedModeShort": "Mode Baca Terproteksi",
    "reports.protectedReaderBadge": "Baca Daring Terproteksi (Non-Unduh)",
    "reports.readInteractiveBtn": "Baca Laporan Interaktif",
    "reports.protectedFooterHint":
      "Tampilan baca daring terproteksi SDGs Center ITPLN. Unduh dan cetak berkas publik dinonaktifkan untuk menjaga hak cipta dokumen.",
    "reports.protectedPolicyTitle": "Kebijakan Akses Dokumen",
    "reports.jumpToReader": "Buka Pembaca Halaman ↑",
    "reports.localPdfBadge": "Baca Daring Terproteksi",
    "reports.coverSubtitle": "TUJUAN PEMBANGUNAN BERKELANJUTAN",
    "reports.yearLabel": "Tahun Edisi",
    "reports.formatLabel": "Jumlah Halaman",
    "reports.dateLabel": "Tanggal Terbit",
    "reports.coverageLabel": "Cakupan SDGs",
    "reports.authorLabel": "Penyusun",
    "reports.readPdfBtn": "Baca Laporan Interaktif",
    "reports.allReportsBtn": "Semua Laporan",
    "reports.officialDoc": "Mode Baca Terproteksi",
    "reports.expandView": "Tampilan Lega",
    "reports.standardView": "Tampilan Standar",
    "reports.fullscreen": "Layar Penuh",
    "reports.exitFullscreen": "Keluar Layar Penuh",
    "reports.quickToc": "Daftar Isi Cepat",
    "reports.execSummary": "Ringkasan Eksekutif",
    "reports.highlightsTitle": "Sorotan Capaian Utama",
    "reports.structureTitle": "Uraian Lengkap & Struktur Laporan",
    "reports.sdgCoverageTitle": "Cakupan Logo SDGs pada Laporan Ini",
    "reports.docAccessTitle": "Kebijakan Akses Dokumen",
    "reports.editionsTitle": "Edisi Laporan Tahunan",
    "reports.exploreMore": "Eksplorasi Lainnya",
    "reports.exploreMoreDesc":
      "Pantau berita terbaru kegiatan 17 SDGs serta capaian pemeringkatan global ITPLN.",

    // Footer
    "footer.btn.explore": "Jelajahi 17 SDGs",
    "footer.btn.rankings": "Capaian THE Impact",
    "footer.campusTitle": "Kampus Utama Menara PLN:",
    "footer.desc":
      "Pusat rujukan akademik dan riset terapan yang mengakselerasi transisi energi bersih, teknologi ketenagalistrikan berkelanjutan, dan aksi mitigasi iklim nasional.",
    "footer.pillarsTitle": "4 Pilar Sasaran SDGs",
    "footer.researchTitle": "Riset & Aksi Lapangan",
    "footer.governanceTitle": "Tata Kelola & Portal Pengelola",
    "footer.pillar.env": "Pilar Pembangunan Lingkungan",
    "footer.pillar.eco": "Pilar Pembangunan Ekonomi",
    "footer.pillar.soc": "Pilar Pembangunan Sosial",
    "footer.pillar.gov": "Pilar Hukum & Tata Kelola",
    "footer.research.1": "Living Lab PLTS & Microgrid 1.25 MWp",
    "footer.research.2": "Pusat Studi Dekarbonisasi Biomassa",
    "footer.research.3": "Inovasi & Ekosistem Industri",
    "footer.research.4": "Pengabdian Desa Mandiri Energi",
    "footer.research.5": "Arsip Laporan Tahunan SDGs",
    "footer.gov.1": "Data Capaian THE Impact Rankings",
    "footer.gov.2": "Profil Kampus & Living Lab",
    "footer.gov.3": "Sertifikasi ISO 37001 SMAP",
    "footer.gov.4": "Kebijakan Kampus Hijau & Bebas Plastik",
    "footer.gov.5": "Kemitraan Global & Nasional",
    "footer.gov.6": "Portal Admin Pengelola Web",
    "footer.rights": "Seluruh hak cipta dilindungi undang-undang.",
    "footer.adminLink": "Dashboard Admin",
    "footer.catalogLink": "Katalog 17 SDGs",
    "skip.main": "Langsung ke konten utama",
  },

  en: {
    // Navigation
    "nav.institution": "Institut Teknologi PLN",
    "nav.sdgscenter": "SDGs Center",
    "nav.home": "Home",
    "nav.sdgs": "SDGs",
    "nav.news": "News",
    "nav.reports": "Reports",
    "nav.contact": "Contact Us",
    "nav.allReports": "All Report Archives",
    "nav.loginAdmin": "Admin Login",
    "nav.dashboardAdmin": "Admin Dashboard",
    "nav.menu": "Menu",
    "nav.langLabel": "Language:",
    "hero.cta.explore": "Explore 17 SDGs",
    "hero.cta.news": "SDGs News & Actions",
    "contact.placeholder.name": "Your full name",
    "contact.placeholder.email": "name@institution.edu",
    "contact.placeholder.subject": "e.g., Clean Energy Research Collaboration / SDGs Partnership",
    "contact.placeholder.message": "Write your message or collaboration proposal...",

    // Top SDG Highlights
    "topSdg.eyebrow": "ACHIEVEMENT PER GOAL",
    "topSdg.title": "Campus Flagship SDGs (Top Global Ranks)",
    "topSdg.desc":
      "Top institutional performance scores reflecting ITPLN's mandate in clean energy transition and social inclusion.",
    "topSdg.detailPrefix": "SDG Details",

    // Campus Profile
    "campus.tag": "INTEGRATED CAMPUS & SUSTAINABILITY LIVING LAB",
    "campus.title": "Leading Energy Transition Education & Research Hub",
    "campus.desc":
      "Headquartered at the Menara PLN Duri Kosambi campus, West Jakarta, ITPLN SDGs Center integrates higher education tridharma with the national energy transition agenda and the acceleration of the UN 17 Sustainable Development Goals (SDGs).",
    "campus.caption.prefix": "Documentation:",
    "campus.btn.sdgs": "EXPLORE 17 SDGS TARGETS",
    "campus.btn.rankings": "THE IMPACT ACHIEVEMENTS",

    // THE Impact Rankings
    "rankings.tag": "GLOBAL CREDIBILITY & ACCOUNTABILITY",
    "rankings.title": "ITPLN THE Impact Rankings Achievements",
    "rankings.desc":
      "Independent assessment by Times Higher Education (THE) Impact Rankings verifies ITPLN's genuine commitment to downstream research, green campus governance, and university tridharma contributions to the 17 SDGs.",
    "rankings.newsEyebrow": "RANKINGS NEWS & PUBLICATIONS",
    "rankings.newsTitle": "ITPLN THE Impact Rankings Releases",
    "rankings.newsDesc":
      "Latest documentation of institutional ranking milestones and official releases.",
    "rankings.readNews": "Read News →",

    // Partners
    "partners.tag": "COLLABORATION NETWORK",
    "partners.title": "Strategic Collaboration Partners for Energy Transition & SDGs",
    "partners.desc":
      "Close synergy with national power enterprises, technical ministries, regional governments, and global academic institutions.",
    "partners.hint":
      "Hover or focus any partner card with the keyboard to pause and open its official website.",
    "partners.pause": "Pause Partner Marquee",
    "partners.resume": "Resume Partner Marquee",

    // SDGs Catalog Grid & Cards
    "grid.tag": "UN 17 GOALS CATALOG",
    "grid.title": "ITPLN 17 Sustainable Development Goals",
    "grid.desc":
      "Select and explore detailed implementations, milestone targets, technological innovations, and academic evidence across every goal.",
    "grid.filter.all": "All Goals (17)",
    "grid.filter.flagship": "ITPLN Flagship (3)",
    "grid.filter.energy": "Energy & Climate (5)",
    "grid.filter.social": "Social & Education (6)",
    "grid.filter.governance": "Governance (6)",
    "grid.banner.eyebrow": "UNITED NATIONS INITIATIVE",
    "grid.banner.title": "SUSTAINABLE DEVELOPMENT GOALS",
    "grid.banner.desc":
      "17 integrated Global Goals to end poverty, protect the planet, and ensure prosperity for all by 2030.",
    "grid.footnote":
      "Every initiative is aligned with Indonesia's national SDGs targets (Bappenas RI) and Times Higher Education (THE) Impact Rankings reporting standards.",
    "grid.card.actions": "Actions",
    "grid.card.publications": "Publications",
    "grid.card.btn": "View Programs & Impact",
    "grid.card.flagship": "ITPLN Flagship",

    // SDG Detail Pages
    "detail.back": "Back to 17 SDGs Catalog",
    "detail.summaryTitle": "Campus Impact Summary",
    "detail.actionsLabel": "Actions & Outreach",
    "detail.publicationsLabel": "Research Publications",
    "detail.officialDoc": "Official ITPLN SDGs Center Documentation",
    "detail.campusFocus": "ITPLN Program Focus:",
    "detail.keyHighlights": "Key Highlights:",
    "detail.sourceLabel": "Source:",
    "detail.impactLabel": "Impact & Outcome:",
    "detail.newsEyebrow": "NEWS & ACTIVITY DOCUMENTATION",
    "detail.newsDesc":
      "Latest updates, campus publications, and implementation milestones managed via the ITPLN SDGs Center Admin Dashboard.",
    "detail.readNews": "Read News →",

    // News Portal & Detail
    "news.eyebrow": "CAMPUS SUSTAINABILITY STORIES & IMPACT",
    "news.title": "Stories, Innovation & Real SDGs Action at ITPLN",
    "news.desc":
      "Follow clean energy transition journeys, student research breakthroughs, inclusive scholarships, and global collaborations across Institut Teknologi PLN for a greener sustainable future.",
    "news.reportsBtn": "SDGs Report Archive",
    "news.searchLabel": "Search News",
    "news.searchPlaceholder": "Search headline, SDG topic, or activity...",
    "news.topicsTitle": "Topics & 17 SDGs",
    "news.archivesTitle": "Monthly Archives",
    "news.reportsTitle": "Annual SDGs Reports",
    "news.all": "All",
    "news.modalEyebrow": "ITPLN SDGs Center • Quick Preview",
    "news.modalClose": "Close",
    "news.detail.authorLabel": "Author:",
    "news.detail.dateLabel": "Date:",
    "news.detail.publishedBy": "Published By",
    "news.detail.back": "Back to News Portal",
    "news.detail.relatedSdgs": "Related SDG Categories",
    "news.detail.moreNews": "More News",
    "news.detail.gallery": "Photo Documentation",
    "news.detail.pdfBadge": "PDF Document Attachment",
    "news.detail.pdfBtn": "Open / Download PDF →",
    "news.detail.readShort": "Read →",

    // Reports Index & Detail
    "reports.eyebrow": "OFFICIAL SUSTAINABILITY DOCUMENTATION",
    "reports.title": "SDGs Annual Reports",
    "reports.desc":
      "Annual publications documenting Institut Teknologi PLN's implementation of the 17 Sustainable Development Goals (SDGs). Available in protected interactive online reading mode directly on this site.",
    "reports.newsBtn": "SDGs News Portal",
    "reports.protectedModeBadge": "Protected Reading Mode",
    "reports.protectedModeShort": "Protected Reader",
    "reports.protectedReaderBadge": "Protected Online Viewing (No Download)",
    "reports.readInteractiveBtn": "Read Interactive Report",
    "reports.protectedFooterHint":
      "Protected online viewing by ITPLN SDGs Center. Public file download and print controls are disabled to protect publication rights.",
    "reports.protectedPolicyTitle": "Document Access Policy",
    "reports.jumpToReader": "Open Page Reader ↑",
    "reports.localPdfBadge": "Protected Online Reader",
    "reports.coverSubtitle": "SUSTAINABLE DEVELOPMENT GOALS",
    "reports.yearLabel": "Edition Year",
    "reports.formatLabel": "Total Pages",
    "reports.dateLabel": "Published Date",
    "reports.coverageLabel": "SDG Coverage",
    "reports.authorLabel": "Prepared By",
    "reports.readPdfBtn": "Read Interactive Report",
    "reports.allReportsBtn": "All Reports",
    "reports.officialDoc": "Protected Reader",
    "reports.expandView": "Expanded View",
    "reports.standardView": "Standard View",
    "reports.fullscreen": "Fullscreen",
    "reports.exitFullscreen": "Exit Fullscreen",
    "reports.quickToc": "Quick Contents",
    "reports.execSummary": "Executive Summary",
    "reports.highlightsTitle": "Key Highlights",
    "reports.structureTitle": "Full Overview & Report Structure",
    "reports.sdgCoverageTitle": "SDG Goals Covered in This Report",
    "reports.docAccessTitle": "Document Access Policy",
    "reports.editionsTitle": "Annual Report Editions",
    "reports.exploreMore": "Explore More",
    "reports.exploreMoreDesc":
      "Follow the latest 17 SDGs activities and global ranking milestones at ITPLN.",

    // Footer
    "footer.btn.explore": "Explore 17 SDGs",
    "footer.btn.rankings": "THE Impact Rankings",
    "footer.campusTitle": "Menara PLN Main Campus:",
    "footer.desc":
      "Academic reference and applied research center accelerating clean energy transition, sustainable power engineering, and national climate action.",
    "footer.pillarsTitle": "4 Pillars of SDGs",
    "footer.researchTitle": "Research & Field Action",
    "footer.governanceTitle": "Governance & Management",
    "footer.pillar.env": "Environmental Development Pillar",
    "footer.pillar.eco": "Economic Development Pillar",
    "footer.pillar.soc": "Social Development Pillar",
    "footer.pillar.gov": "Law & Governance Pillar",
    "footer.research.1": "Solar PV & Microgrid Living Lab 1.25 MWp",
    "footer.research.2": "Biomass Decarbonization Research Center",
    "footer.research.3": "Industry Innovation & Ecosystem",
    "footer.research.4": "Energy-Independent Village Outreach",
    "footer.research.5": "Annual SDGs Report Archive",
    "footer.gov.1": "THE Impact Rankings Performance Data",
    "footer.gov.2": "Campus Profile & Living Lab",
    "footer.gov.3": "ISO 37001 Anti-Bribery Certification",
    "footer.gov.4": "Green Campus & Plastic-Free Policy",
    "footer.gov.5": "Global & National Partnerships",
    "footer.gov.6": "Web Management Admin Portal",
    "footer.rights": "All rights reserved.",
    "footer.adminLink": "Admin Dashboard",
    "footer.catalogLink": "17 SDGs Catalog",
    "skip.main": "Skip to main content",
  },
};

export function getCurrentLang(): LangCode {
  if (typeof window === "undefined") return "id";
  try {
    const saved = localStorage.getItem("itpln_sdgs_lang");
    return saved === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

export function t(key: string, lang: LangCode = getCurrentLang()): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.id[key] ?? key;
}

export function localizeReportTheme(theme: string, lang: LangCode): string {
  if (!theme) return "";
  if (lang === "id") return theme;
  return theme
    .replace(/\bHalaman\b/gi, "Pages")
    .replace(/\bEdisi\b/gi, "Edition")
    .replace(/\bLaporan Tahunan\b/gi, "Annual Report");
}

export function localizeChapterTitle(
  title: string,
  sdgNumber: number | undefined,
  goalNameEn: string | undefined,
  lang: LangCode
): string {
  if (lang === "id") return title;
  if (sdgNumber && goalNameEn) {
    return `SDG ${sdgNumber}: ${goalNameEn}`;
  }
  return title
    .replace(/^Sampul Laporan\b/i, "Report Cover")
    .replace(/^Daftar Isi(\s*\(Table of Contents\))?$/i, "Table of Contents")
    .replace(/^Sambutan Rektor\b/i, "Rector's Foreword")
    .replace(/^Fakta & Data Fakultas ITPLN$/i, "ITPLN Facts & Faculties")
    .replace(/^Fakta & Data ITPLN\b/i, "ITPLN Facts & Data")
    .replace(/\bMahasiswa\b/g, "Students")
    .replace(/^Program Ikatan Kerja ITPLN & PLN$/i, "ITPLN & PLN Work Bond Program")
    .replace(/^Statistik Mahasiswa\b/i, "Student Statistics")
    .replace(/^Sejarah, Profil & Visi Misi ITPLN$/i, "ITPLN History, Profile & Vision")
    .replace(/^Aktivitas & Kontribusi SDGs$/i, "SDGs Activities & Contributions");
}

export function applyLangToDocument(lang: LangCode, doc: Document = document): void {
  if (!doc || !doc.documentElement) return;

  doc.documentElement.lang = lang;
  const dict = DICTIONARY[lang] || DICTIONARY.id;

  // 1. Elements with data-i18n
  doc.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && dict[key]) {
      el.textContent = dict[key];
    }
  });

  // 2. Elements with data-i18n-placeholder
  doc
    .querySelectorAll<HTMLInputElement>("[data-i18n-placeholder]")
    .forEach((input) => {
      const key = input.getAttribute("data-i18n-placeholder");
      if (key && dict[key]) {
        input.placeholder = dict[key];
      }
    });

  // 3. Elements with explicit data-lang-id and data-lang-en
  doc
    .querySelectorAll<HTMLElement>("[data-lang-id][data-lang-en]")
    .forEach((el) => {
      const text = el.getAttribute(`data-lang-${lang}`);
      if (text !== null && text !== "") {
        el.textContent = text;
      }
    });

  // 4. Sync aria-pressed and classes on toggle buttons
  updateToggleButtons(lang, doc);
}

export function applyLang(lang: LangCode): void {
  if (typeof document === "undefined") return;

  try {
    localStorage.setItem("itpln_sdgs_lang", lang);
  } catch {
    // Ignore storage errors in restricted privacy modes
  }

  applyLangToDocument(lang, document);

  // Notify dynamic widgets (newsPortal, reportsPortal, marquee pause button, etc.)
  window.dispatchEvent(new CustomEvent("itpln:langchange", { detail: { lang } }));
}

export function updateToggleButtons(lang: LangCode, doc: Document = document): void {
  const isId = lang === "id";

  const idButtons = doc.querySelectorAll<HTMLButtonElement>(
    "[data-lang-btn='id'], #lang-id, #mobile-lang-id"
  );
  const enButtons = doc.querySelectorAll<HTMLButtonElement>(
    "[data-lang-btn='en'], #lang-en, #mobile-lang-en"
  );

  const setBtnState = (btn: HTMLButtonElement, active: boolean) => {
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.setAttribute("data-active", active ? "true" : "false");
    btn.classList.remove(
      "bg-[#00274D]",
      "bg-itpln-navy",
      "text-white",
      "shadow-xs",
      "shadow-sm",
      "text-slate-600",
      "text-slate-700",
      "hover:text-slate-900"
    );
    if (active) {
      btn.classList.add("bg-[#00274D]", "text-white", "shadow-sm");
    } else {
      btn.classList.add("text-slate-700", "hover:text-slate-900");
    }
  };

  idButtons.forEach((btn) => setBtnState(btn, isId));
  enButtons.forEach((btn) => setBtnState(btn, !isId));
}

export function initGlobalLangDelegation(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const g = window as unknown as Record<string, unknown>;
  if (g.__itplnLangDelegationBound) return;
  g.__itplnLangDelegationBound = true;

  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>("[data-lang-btn]");
    if (!btn) return;
    const code: LangCode =
      btn.getAttribute("data-lang-btn") === "en" ? "en" : "id";
    applyLang(code);
  });
}
