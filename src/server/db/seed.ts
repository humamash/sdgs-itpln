import { hashPassword } from "../auth";
import { shouldUseDarkText } from "./contrast";
import type {
  CmsDatabase,
  NewsArticleRecord,
  SdgFacilityItem,
  SdgGoalRecord,
  SdgProgramItem,
} from "./types";
import newsArchiveSeed from "./newsArchiveSeed.json";

import { SDG_GOALS_DATA } from "../../data/sdgGoals";
import { SDG01_OFFICIAL_DATA } from "../../data/sdg01Details";
import { SDG02_OFFICIAL_DATA } from "../../data/sdg02Details";
import { SDG03_OFFICIAL_DATA } from "../../data/sdg03Details";
import { SDG04_OFFICIAL_DATA } from "../../data/sdg04Details";
import { SDG05_OFFICIAL_DATA } from "../../data/sdg05Details";
import { SDG06_OFFICIAL_DATA } from "../../data/sdg06Details";
import { SDG07_OFFICIAL_DATA } from "../../data/sdg07Details";
import { SDG08_OFFICIAL_DATA } from "../../data/sdg08Details";
import { SDG09_OFFICIAL_DATA } from "../../data/sdg09Details";
import { SDG10_OFFICIAL_DATA } from "../../data/sdg10Details";
import { SDG11_OFFICIAL_DATA } from "../../data/sdg11Details";
import { SDG12_OFFICIAL_DATA } from "../../data/sdg12Details";
import { SDG13_OFFICIAL_DATA } from "../../data/sdg13Details";
import { SDG14_OFFICIAL_DATA } from "../../data/sdg14Details";
import { SDG15_OFFICIAL_DATA } from "../../data/sdg15Details";
import { SDG16_OFFICIAL_DATA } from "../../data/sdg16Details";
import { SDG17_OFFICIAL_DATA } from "../../data/sdg17Details";

interface RawDetailSectionMeta {
  programsKey: string;
  facilitiesKey: string;
  programsEyebrow: string;
  programsTitle: string;
  programsDescription: string;
  facilitiesEyebrow: string;
  facilitiesTitle: string;
  facilitiesDescription: string;
  policiesEyebrow: string;
  policiesTitle: string;
  raw: Record<string, unknown>;
}

const SDG_SECTION_META: Record<number, RawDetailSectionMeta> = {
  1: {
    programsKey: "scholarships",
    facilitiesKey: "communityPrograms",
    programsEyebrow: "UNIVERSITY ANTI-POVERTY PROGRAMMES",
    programsTitle: "Dukungan Mahasiswa Prasejahtera & Program Beasiswa",
    programsDescription:
      "Program afirmasi biaya pendidikan komprehensif bagi mahasiswa dari keluarga ekonomi prasejahtera, yatim dhuafa, dan daerah 3T di ITPLN.",
    facilitiesEyebrow: "COMMUNITY ANTI-POVERTY PROGRAMMES",
    facilitiesTitle: "Aksi Pengabdian Masyarakat & Akses Energi Mandiri",
    facilitiesDescription:
      "Pemanfaatan inovasi teknologi ketenagalistrikan dan energi surya terbarukan untuk mengentaskan kemiskinan berbasis pemberdayaan desa binaan.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Institusi & Target Kuintil Terbawah",
    raw: SDG01_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  2: {
    programsKey: "foodSecurityPrograms",
    facilitiesKey: "agriTechInnovations",
    programsEyebrow: "FOOD SECURITY & NUTRITION PROGRAMMES",
    programsTitle: "Inisiatif Ketahanan Pangan & Nutrisi Kampus",
    programsDescription:
      "Program nutrisi mahasiswa, kewirausahaan kuliner berbasis energi bersih, dan jaring pengaman logistik pangan mahasiswa.",
    facilitiesEyebrow: "ELECTRIFYING AGRICULTURE & AGRITECH",
    facilitiesTitle:
      "Inovasi Teknologi Ketenagalistrikan untuk Pertanian Berkelanjutan",
    facilitiesDescription:
      "Pemanfaatan sistem energi surya dan elektrifikasi cerdas untuk meningkatkan produktivitas panen serta memangkas susut pangan (food loss).",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Pangan Berkelanjutan & Zero Food Waste",
    raw: SDG02_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  3: {
    programsKey: "healthPrograms",
    facilitiesKey: "healthFacilities",
    programsEyebrow: "HEALTH & WELL-BEING INITIATIVES",
    programsTitle: "Program Kesehatan Fisik, Mental, dan Aksi Kemanusiaan",
    programsDescription:
      "Penyediaan layanan konseling sebaya terakreditasi, donor darah massal, serta sentra vaksinasi gratis bagi sivitas akademika dan masyarakat sekitar kampus.",
    facilitiesEyebrow: "SHARED FACILITIES & WELLNESS",
    facilitiesTitle: "Fasilitas Olahraga & Pusat Kebugaran Kampus Terbuka",
    facilitiesDescription:
      "Prasarana olahraga terpadu dan saluran konsultasi yang dirancang untuk menjaga kesehatan jasmani serta rohani seluruh sivitas dan komunitas.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Kawasan Sehat & Bebas Asap Rokok",
    raw: SDG03_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  4: {
    programsKey: "educationPrograms",
    facilitiesKey: "achievements",
    programsEyebrow: "LIFELONG LEARNING & QUALITY EDUCATION",
    programsTitle: "Program Pembelajaran Sepanjang Hayat & Kuliah Industri",
    programsDescription:
      "Pusat sertifikasi profesi terbuka, kuliah tamu langsung pakar industri internasional, serta pengabdian robotika untuk sekolah menengah.",
    facilitiesEyebrow: "NATIONAL AWARDS & ACCREDITATIONS",
    facilitiesTitle: "Prestasi Karya Ilmiah & Akreditasi Internasional IABEE",
    facilitiesDescription:
      "Bukti keunggulan akademik mahasiswa dan dosen ITPLN melalui pengakuan juara kompetisi sains energi dan akreditasi standar global.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Akses Pendidikan Terbuka & Bebas Diskriminasi",
    raw: SDG04_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  5: {
    programsKey: "genderPrograms",
    facilitiesKey: "facilitiesAndPolicies",
    programsEyebrow: "WOMEN IN STEM & LEADERSHIP",
    programsTitle: "Pemberdayaan Mahasiswi Teknik & Afirmasi Insinyur Perempuan",
    programsDescription:
      "Program pembongkaran stereotip gender di sektor ketenagalistrikan melalui afirmasi beasiswa mahasiswi dan pembinaan kepemimpinan organisasi.",
    facilitiesEyebrow: "WORK-LIFE BALANCE & FAMILY WELFARE",
    facilitiesTitle: "Fasilitas Daycare Kampus & Jaminan Hak Maternitas",
    facilitiesDescription:
      "Dukungan konkret bagi dosen, tenaga kependidikan, dan mahasiswa yang telah berkeluarga guna menjaga keseimbangan pengasuhan dan karir.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Kesetaraan Hak, Anti-Diskriminasi & PPKS",
    raw: SDG05_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  6: {
    programsKey: "waterPrograms",
    facilitiesKey: "waterFacilities",
    programsEyebrow: "CLEAN WATER ACCESS & RENEWABLE PUMPS",
    programsTitle: "Aksi Lapangan Pompa Air Surya & Penyediaan Sanitasi Desa",
    programsDescription:
      "Pemanfaatan sistem solar water pump rancangan Fakultas Ketenagalistrikan & Energi Terbarukan (FKET) untuk mengalirkan air bersih di wilayah rawan kekeringan.",
    facilitiesEyebrow: "CAMPUS WATER CONSERVATION & IPAL",
    facilitiesTitle: "Infrastruktur Daur Ulang Air Limbah & Stasiun Minum Gratis",
    facilitiesDescription:
      "Standarisasi fasilitas sanitasi kampus Menara PLN yang mengedepankan efisiensi, daur ulang greywater, dan pengurangan botol plastik sekali pakai.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Kampus Hemat Air & Perlindungan Daerah Resapan",
    raw: SDG06_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  7: {
    programsKey: "innovations",
    facilitiesKey: "infrastructures",
    programsEyebrow: "CLEAN ENERGY INNOVATION & INDUSTRY IMPACT",
    programsTitle: "Inovasi Riset Smart Grid, Kendaraan Listrik & Biomassa",
    programsDescription:
      "Pengembangan teknologi ketenagalistrikan terapan mulai dari standardisasi nasional Smart Meter AMI PLN hingga gasifikasi sampah perkotaan menjadi energi bersih.",
    facilitiesEyebrow: "LIVING LAB & SCALE DEPLOYMENT",
    facilitiesTitle: "Infrastruktur Living Lab PLTS 1.25 MWp & Riset Skala Penuh",
    facilitiesDescription:
      "Fasilitas pembangkit dan laboratorium skala industri yang difungsikan langsung sebagai tempat riset, pengujian, serta pasokan energi bersih kampus.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Komitmen Dekarbonisasi Kampus Menuju Net Zero Emission 2060",
    raw: SDG07_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  8: {
    programsKey: "workPrograms",
    facilitiesKey: "laborStandards",
    programsEyebrow: "EMPLOYMENT & REGIONAL ECONOMIC GROWTH",
    programsTitle:
      "Program Ketenagakerjaan, Sertifikasi K3 & Pemberdayaan Ekonomi",
    programsDescription:
      "Pelatihan kewirausahaan UMKM perdesaan, kerja sama peningkatan SDM daerah kepulauan terdepan, serta uji kompetensi K3 industri.",
    facilitiesEyebrow: "LABOR RIGHTS & DECENT EMPLOYMENT",
    facilitiesTitle:
      "Standar Upah Layak, Kebebasan Berserikat & Perlindungan Outsourcing",
    facilitiesDescription:
      "Jaminan kompensasi di atas standar minimum regional, pengakuan serikat pekerja, serta perlakuan setara bagi seluruh tenaga alih daya.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Kesetaraan Skala Upah & Anti-Kerja Paksa",
    raw: SDG08_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  9: {
    programsKey: "innovations",
    facilitiesKey: "infrastructures",
    programsEyebrow: "INDUSTRY INNOVATION & LINK-AND-MATCH",
    programsTitle: "Kerjasama Industri Global, Inkubasi Startup & Rekayasa Hijau",
    programsDescription:
      "Peringkat Tiga Besar Anugerah Diktiristek, pembinaan wirausaha teknologi energi, pelatihan motor listrik, serta daur ulang limbah plastik menjadi bahan bakar.",
    facilitiesEyebrow: "RESILIENT INFRASTRUCTURE & CONSORTIA",
    facilitiesTitle:
      "Infrastruktur Smart Energy City, Waste-to-Energy & Kajian PLTN",
    facilitiesDescription:
      "Keterlibatan aktif ITPLN dalam cetak biru energi perkotaan ibukota, elektrifikasi pulau terluar, serta kesiapan teknologi daya nuklir nasional.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Pendanaan Riset Terapan & Standarisasi Lab",
    raw: SDG09_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  10: {
    programsKey: "equityPrograms",
    facilitiesKey: "accessibilityServices",
    programsEyebrow: "AFFIRMATIVE ACCESS & ANTI-DISCRIMINATION",
    programsTitle:
      "Beasiswa KTI Gemilang, Penegakan Satgas PPKS & Jalur Afirmasi",
    programsDescription:
      "Membuka peluang bagi kelompok yang kurang terwakili, perlindungan mahasiswa dari kekerasan berbasis gender, serta afirmasi santri daerah.",
    facilitiesEyebrow: "ACCESSIBILITY & INCLUSION SERVICES",
    facilitiesTitle: "Fasilitas Kampus Ramah Disabilitas & Pejabat Keberagaman",
    facilitiesDescription:
      "Penyediaan infrastruktur fisik dan perangkat bantuan belajar bagi mahasiswa berkebutuhan khusus serta advokasi keberagaman multikultural.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Admisi Non-Diskriminatif & SK Rektor Satgas PPKS",
    raw: SDG10_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  11: {
    programsKey: "communityInitiatives",
    facilitiesKey: "urbanFacilities",
    programsEyebrow: "HERITAGE CONSERVATION & COMMUNITY IMPACT",
    programsTitle:
      "Cagar Teknologi Kelistrikan, Inovasi ECO Burn & Paduan Suara Gita Pracalita",
    programsDescription:
      "Menjaga memori sejarah elektrifikasi bangsa, menghibahkan teknologi penuntas sampah pemukiman, dan mengharumkan seni budaya.",
    facilitiesEyebrow: "OPEN ACCESS & URBAN COMMONS",
    facilitiesTitle:
      "Jalur Pedestrian Hijau, Akses Terbuka Lab PLTS & Perpustakaan Publik",
    facilitiesDescription:
      "Menjadikan fasilitas kampus Menara PLN sebagai ruang bersama yang inklusif bagi masyarakat sekitar dan penggiat transisi energi.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "SK Green Campus 2020 & Kebijakan Mobilitas Berkelanjutan",
    raw: SDG11_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  12: {
    programsKey: "practices",
    facilitiesKey: "wasteFacilities",
    programsEyebrow: "CIRCULAR ECONOMY & ZERO WASTE TO LANDFILL",
    programsTitle: "Gerakan Wajib Tumbler, Kantin Etis & Mesin Pencacah Daur Ulang",
    programsDescription:
      "Pelarangan botol plastik kemasan rapat sesuai SE KLHK, standarisasi kantin sehat Koperasi ITPLN, serta pencacah sampah plastik mandiri.",
    facilitiesEyebrow: "WASTE-TO-ENERGY & HAZARDOUS WASTE LABS",
    facilitiesTitle:
      "Lab Gasifikasi Massa, Armada Listrik Roda Tiga & Pengelolaan Limbah B3",
    facilitiesDescription:
      "Mengubah sampah biomasa menjadi bahan bakar terbarukan dan memastikan limbah laboratorium kimia terkelola tanpa mencemari alam.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Regulasi No. 1139B Sampah B3 & Laporan Keberlanjutan Tahunan",
    raw: SDG12_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  13: {
    programsKey: "climatePrograms",
    facilitiesKey: "climateInfrastructures",
    programsEyebrow: "CLIMATE MITIGATION & SNEKTI FORUM",
    programsTitle: "Seminar Nasional SNEKTI, Smart Energy City & Edukasi Iklim",
    programsDescription:
      "Kajian dekarbonisasi sistem tenaga listrik nasional, integrasi EBT perkotaan bersama Pemprov DKI, dan kampanye jejak karbon mahasiswa.",
    facilitiesEyebrow: "INFRASTRUCTURE & CARBON REDUCTION",
    facilitiesTitle: "Microgrid PLTS Offset Emisi & Stasiun Cuaca Otomatis",
    facilitiesDescription:
      "Pusat studi dekarbonisasi, pembangkit terbarukan atap kampus, serta sensor meteorologi pendukung prakiraan daya hijau.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Komitmen Dekarbonisasi Menuju Net Zero Emission 2060",
    raw: SDG13_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  14: {
    programsKey: "marinePrograms",
    facilitiesKey: "conservationFacilities",
    programsEyebrow: "OCEAN & MARINE HABITAT CONSERVATION",
    programsTitle:
      "Waste to Energy Pulau Terluar, Terumbu Karang Buatan & Mangrove",
    programsDescription:
      "Meniadakan risiko tumpahan minyak solar di laut kepulauan, pencetakan artificial reef FABA ramah biota, serta restorasi hutan bakau muara.",
    facilitiesEyebrow: "MARINE HYDRODYNAMICS & ZERO RUNOFF",
    facilitiesTitle: "Turbin Arus Laut & Sistem Pengolahan Limbah Bebas Efluen",
    facilitiesDescription:
      "Pengembangan energi hidrokinetik pasang surut selat sempit serta pencegahan polutan kampus mengalir ke perairan estuari.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kebijakan Pelarangan Pencemaran Perairan & Kapal Listrik",
    raw: SDG14_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  15: {
    programsKey: "landPrograms",
    facilitiesKey: "conservationFacilities",
    programsEyebrow: "TERRESTRIAL ECOSYSTEM & NON-DEFORESTATION",
    programsTitle:
      "Biomassa Non-Deforestasi, Reklamasi Lahan FABA & Konservasi Lereng",
    programsDescription:
      "Pemanfaatan residu pertanian menggantikan batu bara tanpa merusak hutan alam, remediasi tanah tambang, serta perlindungan mata air pegunungan.",
    facilitiesEyebrow: "GREEN CAMPUS & BIODIVERSITY CORRIDORS",
    facilitiesTitle:
      "Kanopi Hayati Kampus Duri Kosambi & Ratusan Lubang Biopori",
    facilitiesDescription:
      "Mempertahankan koridor biodiversitas burung dan vegetasi perkotaan serta penyuburan akuifer tanah kampus.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "SK Green Campus 2020 & Bebas Pestisida Kimia Beracun",
    raw: SDG15_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  16: {
    programsKey: "governancePrograms",
    facilitiesKey: "institutionalPillars",
    programsEyebrow: "ACCOUNTABLE INSTITUTIONS & POLICY OUTREACH",
    programsTitle:
      "Penasihat Energi DRN & DPR-RI, Sinergi Penegak Hukum & Pemilu BEM",
    programsDescription:
      "Kontribusi naskah kebijakan transisi listrik nasional, kerjasama keamanan wilayah Cengkareng, serta demokrasi pemilihan mahasiswa terbuka.",
    facilitiesEyebrow: "ANTI-BRIBERY & ACADEMIC FREEDOM",
    facilitiesTitle: "Anti-Penyuapan SMAP ISO 37001, Senat Terpilih & Mimbar Ilmiah",
    facilitiesDescription:
      "Penegakan integritas bebas gratifikasi, tata kelola normatif oleh senat dosen terpilih, dan otonomi penelitian ilmiah tanpa pembungkaman.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Statuta ITPLN 2020 & Saluran Pengaduan Whistleblowing",
    raw: SDG16_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
  17: {
    programsKey: "partnerships",
    facilitiesKey: "platforms",
    programsEyebrow: "GLOBAL PARTNERSHIP & MULTI-STAKEHOLDER ALLIANCES",
    programsTitle:
      "MoU Konsorsium 3 Universitas Australia, Riset Korea & Sinergi Pemda",
    programsDescription:
      "Kolaborasi trilateral transisi energi dengan Melbourne, Monash, Queensland, aliansi rekayasa NEC Power & IAE, serta kerjasama sampah WTE Jakarta Barat.",
    facilitiesEyebrow: "SDGS PLATFORMS & SUSTAINABILITY AUDIT",
    facilitiesTitle: "SDGs Center ITPLN, Konsorsium APERTI BUMN & Edukasi EV",
    facilitiesDescription:
      "Publikasi rutin Laporan Keberlanjutan tahunan, aliansi beasiswa perguruan tinggi BUMN, dan percepatan adopsi transportasi listrik.",
    policiesEyebrow: "POLICY & TARGETS",
    policiesTitle: "Kerangka Kemitraan Terbuka, Dana Pendampingan & UN SDSN",
    raw: SDG17_OFFICIAL_DATA as unknown as Record<string, unknown>,
  },
};

function normalizeProgram(item: Record<string, unknown>): SdgProgramItem {
  const highlightsRaw = item.highlights ?? item.benefits ?? [];
  return {
    id: String(item.id || `prog-${Math.random().toString(36).slice(2, 8)}`),
    title: String(item.title || item.name || ""),
    category: String(item.category || item.partnerScope || "Program Kampus"),
    provider: String(
      item.provider || item.leadEntity || item.partnerEntities || "ITPLN"
    ),
    description: String(item.description || ""),
    highlights: Array.isArray(highlightsRaw)
      ? highlightsRaw.map((h) => String(h))
      : [],
    sourceUrl: item.sourceUrl ? String(item.sourceUrl) : undefined,
  };
}

function normalizeFacility(item: Record<string, unknown>): SdgFacilityItem {
  const tag = String(
    item.capacity ||
      item.scale ||
      item.type ||
      item.scope ||
      item.focusArea ||
      item.location ||
      "Program & Fasilitas"
  );
  const subLabel = String(
    item.implementer ||
      (item.capacity ? item.location : "") ||
      (item.scale ? item.focusArea : "") ||
      ""
  );
  return {
    id: String(item.id || `fac-${Math.random().toString(36).slice(2, 8)}`),
    title: String(item.name || item.title || ""),
    tag,
    subLabel,
    description: String(item.description || ""),
    impact: String(item.impact || item.recognition || ""),
    sourceUrl: item.sourceUrl ? String(item.sourceUrl) : undefined,
  };
}

export function createInitialSeedDatabase(): CmsDatabase {
  const now = new Date().toISOString();
  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "ItplnSdgs2026!";
  const adminDisplayName =
    process.env.ADMIN_DISPLAY_NAME || "Administrator SDGs Center ITPLN";

  const sdgGoals: SdgGoalRecord[] = SDG_GOALS_DATA.map((goal) => {
    const meta = SDG_SECTION_META[goal.number];
    const raw = meta.raw;
    const rawPrograms = Array.isArray(raw[meta.programsKey])
      ? (raw[meta.programsKey] as Record<string, unknown>[])
      : [];
    const rawFacilities = Array.isArray(raw[meta.facilitiesKey])
      ? (raw[meta.facilitiesKey] as Record<string, unknown>[])
      : [];
    const rawPolicies = Array.isArray(raw.keyPolicies)
      ? (raw.keyPolicies as Record<string, unknown>[])
      : [];

    return {
      number: goal.number,
      code: goal.code,
      name: goal.name,
      nameId: goal.nameId,
      colorHex: goal.colorHex,
      isDarkText: shouldUseDarkText(goal.colorHex),
      mandate: goal.mandate,
      actions: goal.actions,
      publications: goal.publications,
      image: goal.image,
      icon: goal.icon,
      priorityFlag: Boolean(goal.priorityFlag),
      unMandateTitle: String(raw.unMandateTitle || goal.name),
      unMandateDescription: String(raw.unMandateDescription || goal.mandate),
      officialSourceUrl: raw.officialSourceUrl
        ? String(raw.officialSourceUrl)
        : undefined,
      universityProgramSummary: String(
        raw.universityProgramSummary || goal.mandate
      ),
      programsEyebrow: meta.programsEyebrow,
      programsTitle: meta.programsTitle,
      programsDescription: meta.programsDescription,
      programs: rawPrograms.map(normalizeProgram),
      facilitiesEyebrow: meta.facilitiesEyebrow,
      facilitiesTitle: meta.facilitiesTitle,
      facilitiesDescription: meta.facilitiesDescription,
      facilities: rawFacilities.map(normalizeFacility),
      policiesEyebrow: meta.policiesEyebrow,
      policiesTitle: meta.policiesTitle,
      policies: rawPolicies.map((pol, idx) => ({
        id: `pol-${goal.number}-${idx + 1}`,
        title: String(pol.title || ""),
        description: String(pol.description || ""),
      })),
      updatedAt: now,
    };
  });

  return {
    version: 1,
    updatedAt: now,
    adminUsers: [
      {
        id: "admin-1",
        username: adminUsername,
        displayName: adminDisplayName,
        passwordHash: hashPassword(adminPassword),
        role: "admin",
        updatedAt: now,
      },
    ],
    siteSettings: {
      institutionName: "Institut Teknologi PLN",
      institutionNameEn: "Institut Teknologi PLN",
      brandTitle: "SDGs",
      brandAccent: "Center",
      campusTitle: "Kampus Utama Menara PLN:",
      campusAddress:
        "Jl. Lingkar Luar Barat, Duri Kosambi, Cengkareng, Jakarta Barat 11750",
      campusAddressEn:
        "Menara PLN, Jl. Lingkar Luar Barat, Duri Kosambi, Cengkareng, West Jakarta 11750",
      secondCampusTitle: "Kampus Kedua: Sekolah Pascasarjana ITPLN (Grha YPK PLN)",
      secondCampusTitleEn: "Second Campus: ITPLN Postgraduate School (Grha YPK PLN)",
      secondCampusAddress:
        "Jl. Lebak Bulus Tengah No. 5, RT.2/RW.4, Cilandak Barat, Kec. Cilandak, Jakarta Selatan 12430",
      secondCampusAddressEn:
        "Jl. Lebak Bulus Tengah No. 5, Cilandak Barat, South Jakarta 12430, Indonesia",
      secondCampusPhone: "(021) 5440342",
      secondCampusEmail: "pascasarjana@itpln.ac.id",
      secondCampusPrograms: [
        "Magister (S2) Teknik Elektro",
        "Magister (S2) Ilmu Komputer",
        "Magister (S2) Teknik Sipil",
        "Magister (S2) Teknik Mesin",
        "Program Profesi Insinyur (PPI)",
      ],
      email: "rektorat@itpln.ac.id",
      phone: "(021) 5440342",
      fax: "(021) 5440343",
      extraContacts: [
        {
          id: "info-instagram-itpln",
          label: "Instagram",
          value: "@itpln",
          href: "https://www.instagram.com/itpln",
          icon: "globe",
        },
        {
          id: "info-website-itpln",
          label: "Website",
          value: "itpln.ac.id",
          href: "https://itpln.ac.id",
          icon: "globe",
        },
        {
          id: "info-pmb-itpln",
          label: "Web PMB",
          value: "infopmb.itpln.ac.id",
          href: "https://infopmb.itpln.ac.id",
          icon: "globe",
        },
      ],
      heroLogo: "/images/logo-sdgs-center-itpln.png",
      navbarLogo: "/images/logo-sdgs-center-itpln.png",
      faviconLogo: "/images/logo-sdgs-center-itpln.png",
      footerLogo: "/images/logo-sdgs-center-itpln.png",
      footerStrip:
        "Komitmen Transisi Energi & Keberlanjutan Sivitas Akademika ITPLN Menuju Net Zero Emission 2060.",
      footerStripEn:
        "ITPLN Academic Community Commitment to Energy Transition & Sustainability Towards Net Zero Emission 2060.",
      footerDescription:
        "Pusat rujukan akademik dan riset terapan yang mengakselerasi transisi energi bersih, teknologi ketenagalistrikan berkelanjutan, dan aksi mitigasi iklim nasional.",
      accreditations: [
        "Terakreditasi BAN-PT Unggul",
        "Terakreditasi Internasional IABEE",
        "Anggota UN SDSN Indonesia",
      ],
    },
    heroSlides: [
      {
        id: "hero-main",
        category: "",
        categoryEn: "",
        headline: "Institut Teknologi PLN",
        headlineEn: "Institut Teknologi PLN",
        subheadline: "Sustainable Development Goals",
        subheadlineEn: "Sustainable Development Goals",
        ctaText: "",
        ctaTextEn: "",
        ctaUrl: "",
        secondaryCtaText: "",
        secondaryCtaTextEn: "",
        secondaryCtaUrl: "",
        image: "/images/hero-sdgs-itpln.jpg",
        sortOrder: 1,
      },
    ],
    campusProfile: {
      tag: "KAMPUS TERPADU & LIVING LAB KEBERLANJUTAN",
      tagEn: "INTEGRATED CAMPUS & SUSTAINABILITY LIVING LAB",
      title: "Pusat Pendidikan & Riset Transisi Energi Terdepan",
      titleEn: "Leading Energy Transition Education & Research Hub",
      description:
        "Berpusat di kampus Menara PLN Duri Kosambi, Jakarta Barat, SDGs Center Institut Teknologi PLN mengintegrasikan tridharma perguruan tinggi dengan agenda transisi energi nasional dan percepatan pencapaian 17 Sasaran Pembangunan Berkelanjutan (SDGs) PBB.",
      descriptionEn:
        "Headquartered at the Menara PLN Duri Kosambi campus, West Jakarta, ITPLN SDGs Center integrates higher education tridharma with the national energy transition agenda and the acceleration of the UN 17 Sustainable Development Goals (SDGs).",
      image: "/images/gedung-itpln.jpg",
      imageAlt:
        "Gedung Menara Rektorat Institut Teknologi PLN, Duri Kosambi, Cengkareng, Jakarta Barat",
      captionPrefix: "Dokumentasi:",
      captionPrefixEn: "Documentation:",
      captionText:
        "Menara Institut Teknologi PLN di Duri Kosambi, Cengkareng, Jakarta Barat, kampus terintegrasi yang difungsikan sebagai living lab microgrid energi terbarukan dan pusat koordinasi SDGs Center ITPLN.",
      captionTextEn:
        "Institut Teknologi PLN Tower in Duri Kosambi, Cengkareng, West Jakarta, an integrated campus serving as a renewable energy microgrid living lab and ITPLN SDGs Center coordination hub.",
      ctaLabel: "Jelajahi Aksi & Implementasi 17 SDGs",
      ctaLabelEn: "EXPLORE 17 SDGS TARGETS",
      features: [
        {
          id: "feat-1",
          title: "Living Lab Dekarbonisasi & Energi Bersih",
          titleEn: "Decarbonization & Clean Energy Living Lab",
          description:
            "Kampus ITPLN dilengkapi instalasi pembangkit listrik tenaga surya (PLTS) mandiri, fasilitas riset pengolahan limbah perkotaan menjadi pelet biomassa (Waste to Energy Center), dan stasiun uji konversi motor listrik.",
          descriptionEn:
            "Interactive rooftop solar testing facilities, biomass pellet processing from organic waste (Waste to Energy), EV charging stations, and campus-wide digital energy audit systems.",
        },
        {
          id: "feat-2",
          title: "Akses Pendidikan Inklusif & Afirmasi Daerah 3T",
          titleEn: "Inclusive Affirmation & Educational Equity",
          description:
            "Komitmen pemerataan sosial melalui beasiswa penuh Pemda Papua (Otsus), aliansi beasiswa APERTI BUMN, beasiswa YBM PLN, serta skema bantuan darurat kemahasiswaan guna menjamin nol angka putus kuliah.",
          descriptionEn:
            "Equal access to energy education through full scholarships from Papua Regional Government, APERTI BUMN, YBM PLN, and affirmative admissions for remote frontier youth.",
        },
        {
          id: "feat-3",
          title: "Sinergi Ekosistem PLN Group & Kemitraan Global",
          titleEn: "Strategic Energy Ecosystem Partnerships",
          description:
            "Kolaborasi strategis tridharma bersama holding PT PLN (Persero), kementerian terkait, serta universitas mitra di Australia dan Korea Selatan dalam pengembangan riset jaringan cerdas (smart grid) masa depan.",
          descriptionEn:
            "Applied downstream research collaboration with PLN Group holding, international energy university consortiums, technical ministries, and global power industry partners.",
        },
      ],
    },
    rankings: {
      tag: "KREDIBILITAS & AKUNTABILITAS GLOBAL",
      tagEn: "GLOBAL CREDIBILITY & ACCOUNTABILITY",
      title: "Capaian THE Impact Rankings ITPLN",
      titleEn: "ITPLN THE Impact Rankings Achievements",
      description:
        "Penilaian independen Times Higher Education (THE) Impact Rankings membuktikan komitmen nyata ITPLN dalam hilirisasi riset, tata kelola ramah lingkungan, dan kontribusi tridharma terhadap 17 Sasaran Pembangunan Berkelanjutan.",
      descriptionEn:
        "Independent assessment by Times Higher Education (THE) Impact Rankings verifies ITPLN's commitment to downstream research, green campus governance, and university tridharma contributions to the 17 SDGs.",
      sdgSectionEyebrow: "CAPAIAN PER GOAL",
      sdgSectionTitle: "SDG Unggulan Kampus (Top Global Ranks)",
      sdgSectionDescription:
        "Skor capaian tertinggi yang mencerminkan mandat ITPLN dalam transisi energi bersih dan inklusi sosial.",
      overallRanks: [
        {
          id: "rank-world",
          title: "WORLDWIDE RANK",
          targetNumber: 15,
          scope: "DUNIA",
          label: "THE IMPACT RATINGS 2026",
          bgColor: "#00274D",
          borderColor: "#00A3E0",
          sortOrder: 1,
        },
        {
          id: "rank-asean",
          title: "ASEAN RANK",
          targetNumber: 3,
          scope: "ASIA TENGGARA",
          label: "THE IMPACT RATINGS 2026",
          bgColor: "#003B73",
          borderColor: "#00A3E0",
          sortOrder: 2,
        },
        {
          id: "rank-domestic",
          title: "DOMESTIC RANK",
          targetNumber: 1,
          scope: "NASIONAL (INDONESIA)",
          label: "THE IMPACT RATINGS 2026",
          bgColor: "#001730",
          borderColor: "#FFD100",
          sortOrder: 3,
        },
      ],
      sdgRanks: [
        {
          id: "sdg-rank-1",
          sdgNumber: 1,
          title: "SDG 1: NO POVERTY",
          targetNumber: 5,
          scope: "GLOBAL",
          subtext: "SDG 1",
          label: "Pemberdayaan Komunitas 3T",
          bgColor: "#E5243B",
          sortOrder: 1,
        },
        {
          id: "sdg-rank-6",
          sdgNumber: 6,
          title: "SDG 6: CLEAN WATER",
          targetNumber: 11,
          scope: "GLOBAL",
          subtext: "SDG 6",
          label: "Pompa Air Surya & Sanitasi",
          bgColor: "#26BDE2",
          sortOrder: 2,
        },
        {
          id: "sdg-rank-7",
          sdgNumber: 7,
          title: "SDG 7: CLEAN ENERGY",
          targetNumber: 13,
          scope: "GLOBAL",
          subtext: "SDG 7",
          label: "Living Lab PLTS & Microgrid",
          bgColor: "#4C9F38",
          sortOrder: 3,
        },
      ],
    },
    stats: [
      {
        id: "stat-1",
        target: 17,
        suffix: "",
        title: "Tujuan SDGs",
        titleEn: "SDG Goals",
        subtitle: "Target Global",
        subtitleEn: "Global Targets",
        sortOrder: 1,
      },
      {
        id: "stat-2",
        target: 52,
        suffix: "",
        title: "Proyek Aktif",
        titleEn: "Active Projects",
        subtitle: "Sedang Berjalan",
        subtitleEn: "In Progress",
        sortOrder: 2,
      },
      {
        id: "stat-3",
        target: 281,
        suffix: "",
        title: "Mitra Industri",
        titleEn: "Industry Partners",
        subtitle: "Kolaborasi",
        subtitleEn: "Collaborations",
        sortOrder: 3,
      },
      {
        id: "stat-4",
        target: 4500,
        suffix: "+",
        title: "Mahasiswa Terlibat",
        titleEn: "Students Engaged",
        subtitle: "Dampak Komunitas",
        subtitleEn: "Community Impact",
        sortOrder: 4,
      },
    ],
    partners: [
      {
        id: "pln-holding",
        name: "PT PLN (Persero)",
        shortName: "PLN",
        category: "Holding BUMN",
        accentColor: "#003B73",
        logo: "/images/partners/pln.png",
        websiteUrl: "https://web.pln.co.id",
        sortOrder: 1,
      },
      {
        id: "ypk-pln",
        name: "Yayasan Pendidikan & Kesejahteraan PLN",
        shortName: "YPK",
        category: "Yayasan Pendidikan",
        accentColor: "#006B99",
        logo: "/images/partners/ypk-pln.png",
        websiteUrl: "https://ypkpln.org",
        sortOrder: 2,
      },
      {
        id: "kesdm",
        name: "Kementerian ESDM RI",
        shortName: "KESDM",
        category: "Pemerintah RI",
        accentColor: "#0284C7",
        logo: "/images/partners/kesdm.svg",
        websiteUrl: "https://www.esdm.go.id",
        sortOrder: 3,
      },
      {
        id: "brin",
        name: "Badan Riset dan Inovasi Nasional",
        shortName: "BRIN",
        category: "Lembaga Riset",
        accentColor: "#DC2626",
        logo: "/images/partners/brin.svg",
        websiteUrl: "https://www.brin.go.id",
        sortOrder: 4,
      },
      {
        id: "pln-ip",
        name: "PT PLN Indonesia Power",
        shortName: "PLN IP",
        category: "Green Hydrogen",
        accentColor: "#0369A1",
        logo: "/images/partners/indonesia-power.png",
        websiteUrl: "https://www.plnindonesiapower.co.id",
        sortOrder: 5,
      },
      {
        id: "pln-np",
        name: "PT PLN Nusantara Power",
        shortName: "PLN NP",
        category: "Co-Firing Biomassa",
        accentColor: "#0F766E",
        logo: "/images/partners/pjb.png",
        websiteUrl: "https://www.plnnusantarapower.co.id",
        sortOrder: 6,
      },
      {
        id: "icon-plus",
        name: "PT PLN Icon Plus",
        shortName: "ICON+",
        category: "Smart Grid IoT",
        accentColor: "#00A3E0",
        logo: "/images/partners/icon-plus.jpg",
        websiteUrl: "https://plniconplus.co.id",
        sortOrder: 7,
      },
      {
        id: "pln-enjiniring",
        name: "PT PLN Enjiniring",
        shortName: "PLNE",
        category: "Rekayasa Ketenagalistrikan",
        accentColor: "#0284C7",
        logo: "/images/partners/pln-enjiniring.jpg",
        websiteUrl: "https://www.plne.co.id",
        sortOrder: 8,
      },
      {
        id: "aperti-bumn",
        name: "APERTI BUMN",
        shortName: "APERTI",
        category: "Aliansi Perguruan Tinggi BUMN",
        accentColor: "#1D4ED8",
        logo: "/images/partners/aperti.png",
        websiteUrl: "https://aperti.or.id",
        sortOrder: 9,
      },
      {
        id: "uniten",
        name: "Universiti Tenaga Nasional",
        shortName: "UNITEN",
        category: "Universitas Global",
        accentColor: "#003B73",
        logo: "/images/partners/uniten.png",
        websiteUrl: "https://www.uniten.edu.my",
        sortOrder: 10,
      },
      {
        id: "ugm",
        name: "Universitas Gadjah Mada",
        shortName: "UGM",
        category: "Universitas Mitra",
        accentColor: "#0F766E",
        logo: "/images/partners/ugm.svg",
        websiteUrl: "https://ugm.ac.id",
        sortOrder: 11,
      },
      {
        id: "adb",
        name: "Asian Development Bank",
        shortName: "ADB",
        category: "Pendanaan Pembangunan",
        accentColor: "#0284C7",
        logo: "/images/partners/adb.svg",
        websiteUrl: "https://www.adb.org",
        sortOrder: 12,
      },
      {
        id: "nec-power",
        name: "NEC Power Korea",
        shortName: "NEC",
        category: "Teknologi Energi Global",
        accentColor: "#1E40AF",
        logo: "/images/partners/nec-power.jpg",
        websiteUrl: "https://www.nec.com",
        sortOrder: 13,
      },
      {
        id: "stu-bratislava",
        name: "Slovak University of Technology",
        shortName: "STU",
        category: "Universitas Global",
        accentColor: "#0369A1",
        logo: "/images/partners/stu-bratislava.jpg",
        websiteUrl: "https://www.stuba.sk",
        sortOrder: 14,
      },
      {
        id: "telkom-univ",
        name: "Telkom University",
        shortName: "TEL-U",
        category: "Universitas Mitra",
        accentColor: "#C5192D",
        logo: "/images/partners/telkom-university.jpg",
        websiteUrl: "https://telkomuniversity.ac.id",
        sortOrder: 15,
      },
      {
        id: "univ-pertamina",
        name: "Universitas Pertamina",
        shortName: "UPER",
        category: "Universitas Mitra",
        accentColor: "#0284C7",
        logo: "/images/partners/universitas-pertamina.jpg",
        websiteUrl: "https://universitaspertamina.ac.id",
        sortOrder: 16,
      },
      {
        id: "usaid",
        name: "USAID Indonesia",
        shortName: "USAID",
        category: "Kemitraan Internasional",
        accentColor: "#1D4ED8",
        logo: "/images/partners/usaid.jpg",
        websiteUrl: "https://www.usaid.gov",
        sortOrder: 17,
      },
      {
        id: "pemkab-klungkung",
        name: "Pemerintah Kabupaten Klungkung",
        shortName: "KLK",
        category: "Pemerintah Daerah",
        accentColor: "#0F766E",
        logo: "/images/partners/pemkab-klungkung.jpg",
        websiteUrl: "https://klungkungkab.go.id",
        sortOrder: 18,
      },
    ],
    sdgGoals,
    news: newsArchiveSeed as NewsArticleRecord[],
    reports: [
      {
        id: "report-2021",
        slug: "2021",
        year: 2021,
        title: "SDGs Report ITPLN 2021",
        subtitle: "Bridging the Academic Gaps during the Pandemic Time: Menjembatani Kesenjangan Akademik di Masa Pandemi",
        theme: "Edisi 2021",
        summary:
          "Laporan resmi SDGs Institut Teknologi PLN Tahun 2021 (40 halaman) yang memuat sambutan Rektor Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, capaian peringkat 1000+ THE Impact Rankings dengan 4 SDG unggulan (SDG 8, 7, 5, 17), data ±5.000 mahasiswa, 32 laboratorium, 14 paten, 129 HAKI, 90 publikasi Scopus, serta dokumentasi 9 bab aksi SDGs (SDG 1, 3, 4, 5, 7, 8, 9, 11, dan 12).",
        content: [
          "### Sambutan Rektor & Komitmen Transisi Energi Masa Pandemi",
          '"Institut Teknologi PLN memiliki komitmen yang kuat untuk dapat menyelaraskan visi dan misi pendidikan dengan Tujuan Pembangunan Berkelanjutan (Sustainable Development Goals). Selain bantuan dan program kemasyarakatan, ITPLN banyak melakukan pengembangan pendidikan, keilmuan, keterampilan, dan penelitian di bidang energi, terutama yang berkaitan dengan Energi Baru dan Terbarukan (EBT)." - Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, Rektor ITPLN.',
          "Untuk mendukung keberlanjutan pelaksanaan SDGs, ITPLN mengembangkan ekosistem Transisi Energi yang mencakup program Waste-To-Energy (WTE), Photovoltaics Panel Generator (mini PLTS), serta mini PLTU berbasis biomassa dan sampah. Tahun sebelumnya, ITPLN mencatatkan peringkat 1000+ THE Impact Rankings dengan empat SDG unggulan pada SDG 8, SDG 7, SDG 5, dan SDG 17.",
          "### Fakta & Data Kelembagaan ITPLN 2021",
          "Berlokasi di Kampus Utama Menara PLN Duri Kosambi, Jakarta Barat dan Kampus Program Magister Grha YPK PLN Lebak Bulus, ITPLN melayani sekitar 5.000 mahasiswa pada empat fakultas (FKET, FTBE, FTIK, FTEN). Dokumen ini mencatat capaian riset dan fasilitas meliputi 14 Paten, 129 HAKI, 6 Merek, 90 publikasi terindeks Scopus, 78 Jurnal, 32 Laboratorium, 3 Mini Pembangkit Listrik, fasilitas pengolahan sampah, pengolahan air, klinik kesehatan, dan perpustakaan.",
          "### Ringkasan 9 Bab Implementasi SDGs",
          "- SDG 1 (Menghapus Kemiskinan): Program Beasiswa APERTI BUMN dan YBM PLN bagi mahasiswa berprestasi dan prasejahtera.\n- SDG 3 (Kesehatan & Kesejahteraan): Bantuan sembako, layanan vaksinasi pandemi, donor darah rutin, serta fasilitas olahraga kampus.\n- SDG 4 (Pendidikan Bermutu): Pelaksanaan webinar rutin, Gerakan Sahabat Mengajar (GSM) ITPLN, sertifikasi ITCC, serta pemasangan PLTS untuk penerangan umum.\n- SDG 5 (Kesetaraan Gender): Data partisipasi gender (66,23% dan 33,77%) serta kolaborasi pengarusutamaan gender bersama Kemen PPPA.\n- SDG 7 (Energi Bersih & Terjangkau): Riset Fuel Cell, Waste-To-Energy (peuyeumisasi sampah & TOSS Klungkung), Green Campus, kompor listrik kafetaria, panel surya kampus, kuliah umum Smart Grid, dan transportasi nol emisi.\n- SDG 8 & 9 (Pekerjaan Layak & Inovasi): Pendampingan Rubik UMKM serta penyelenggaraan seminar nasional SNEKTI 2021.\n- SDG 11 & 12 (Kota Berkelanjutan & Produksi Bertanggung Jawab): Mini Museum Ketenagalistrikan, transportasi nol emisi, program Progreen, dan Laboratorium Gasifikasi Sampah ITPLN.",
        ].join("\n\n"),
        highlights: [
          "Dokumen resmi lengkap 40 halaman (5.1 MB) tersimpan lokal dan dapat dibaca interaktif langsung dengan 15 navigasi bab per halaman.",
          "Capaian peringkat 1000+ THE Impact Rankings dengan 4 SDG unggulan (SDG 8, SDG 7, SDG 5, dan SDG 17) serta pengembangan program Waste-To-Energy, mini PLTS, dan mini PLTU.",
          "Fakta dan data kampus: ±5.000 mahasiswa, 32 laboratorium, 3 mini pembangkit listrik, 14 paten, 129 HAKI, 90 publikasi Scopus, dan 78 jurnal.",
          "Cakupan 9 bab terstruktur mencakup SDG 1, SDG 3, SDG 4, SDG 5, SDG 7, SDG 8, SDG 9, SDG 11, dan SDG 12 termasuk program TOSS Klungkung, Gerakan Sahabat Mengajar, dan SNEKTI 2021.",
        ],
        publishedDate: "2021-11-30",
        author: "Tim SDGs Center Institut Teknologi PLN",
        coverImage: "/images/reports/cover-2021.jpg",
        previewImages: [
          "/images/reports/preview-2021-1.jpg",
          "/images/reports/preview-2021-2.jpg",
          "/images/reports/preview-2021-3.jpg",
        ],
        documentUrl: "/documents/reports/sdgs-report-itpln-2021.pdf",
        pageCount: 40,
        fileSizeLabel: "5.1 MB",
        chapters: [
          { title: "Sampul Laporan SDGs ITPLN 2021", page: 1 },
          { title: "Daftar Isi", page: 2 },
          { title: "Sambutan Rektor (Prof. Dr. Ir. Iwa Garniwa)", page: 3 },
          { title: "Fakta & Data ITPLN (±5.000 Mahasiswa)", page: 4 },
          { title: "Sejarah, Profil & Visi Misi ITPLN", page: 5 },
          { title: "Aktivitas & Kontribusi SDGs", page: 6 },
          { title: "SDG 1: Menghapus Kemiskinan", page: 7, sdgNumber: 1 },
          { title: "SDG 3: Kesehatan & Kesejahteraan", page: 8, sdgNumber: 3 },
          { title: "SDG 4: Pendidikan Bermutu", page: 13, sdgNumber: 4 },
          { title: "SDG 5: Kesetaraan Gender", page: 19, sdgNumber: 5 },
          { title: "SDG 7: Energi Bersih & Terjangkau", page: 21, sdgNumber: 7 },
          { title: "SDG 8: Pekerjaan Layak & Ekonomi", page: 32, sdgNumber: 8 },
          { title: "SDG 9: Industri, Inovasi & Infrastruktur", page: 33, sdgNumber: 9 },
          { title: "SDG 11: Kota & Komunitas Berkelanjutan", page: 34, sdgNumber: 11 },
          { title: "SDG 12: Konsumsi & Produksi Bertanggung Jawab", page: 38, sdgNumber: 12 },
        ],
        sdgNumbers: [1, 3, 4, 5, 7, 8, 9, 11, 12],
        sortOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "report-2022",
        slug: "2022",
        year: 2022,
        title: "SDGs Report ITPLN 2022",
        subtitle: "Volume 1 (2022): Bridging the Academic Gaps & Akselerasi Kampus Energi Bersih",
        theme: "Volume 1 (2022)",
        summary:
          "Laporan resmi SDGs Institut Teknologi PLN Volume 1 Tahun 2022 (42 halaman) yang mendokumentasikan perluasan program studi energi dan kewilayahan, Beasiswa Pemda Papua & APERTI BUMN, program MBKM & Magang Reguler PLN, instalasi PLTS/PLTMH di Kabupaten Bogor, Laboratorium Gasifikasi Massa, hingga kemitraan global bersama Slovak University of Technology, NEC Power Korea, dan Asian Development Bank.",
        content: [
          "### Sambutan Rektor & Penguatan Ekosistem Kampus Berkelanjutan",
          '"Laporan ini diterbitkan sebagai wujud komitmen ITPLN terhadap pelaksanaan SDG di semua lini kehidupan, baik di dalam maupun di luar kampus, serta menjadi inspirasi bagi seluruh elemen kampus untuk berkontribusi dalam koridor SDGs." - Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, Rektor ITPLN.',
          "Pada edisi 2022, ITPLN memperluas struktur akademik pada empat fakultas dengan kehadiran program studi strategis seperti S1 Teknik Tenaga Listrik, S1 Sistem Energi, dan S1 Geografi yang melayani lebih dari 5.000 mahasiswa didukung 32 laboratorium dan 3 mini pembangkit listrik.",
          "### Program Afirmasi, Pengabdian Masyarakat & Energi Terbarukan",
          "Implementasi lapangan tahun 2022 diperkuat melalui Program Beasiswa APERTI BUMN, YBM PLN Cahaya Pintar, Beasiswa Pemda Papua, pembukaan program MBKM & Magang Reguler PLN, pelatihan instalasi dan pemeliharaan AC di Kecamatan Ciledug, serta pemasangan PLTS dan PLTMH oleh mahasiswa Teknik Mesin di Kabupaten Bogor.",
          "### Cakupan 9 Bab Implementasi SDGs & Jejaring Kemitraan Global",
          "- SDG 1 (Menghapus Kemiskinan): Beasiswa APERTI BUMN, YBM PLN Cahaya Pintar, Beasiswa Pemda Papua, MBKM & Magang PLN, serta pengabdian teknologi tepat guna.\n- SDG 3 (Kesehatan & Kesejahteraan): ITPLN Give Blood Save Life, layanan kesehatan civitas akademika, bantuan pesantren, dan fasilitas olahraga kampus.\n- SDG 4 (Pendidikan Bermutu): Webinar rutin, Workshop Outlook, serta Pengabdian kepada Masyarakat (PkM) pembelajaran rangkaian listrik Sinergimas.\n- SDG 5 (Kesetaraan Gender): Pengarusutamaan gender (komposisi 70% dan 30%) bersama Kemen PPPA.\n- SDG 7 (Energi Bersih & Terjangkau): PkM penerapan teknologi Pembangkit Listrik Tenaga Surya (PLTS) tepat guna bagi masyarakat.\n- SDG 11 & 12 (Kota Berkelanjutan & Produksi Bertanggung Jawab): Mini Museum Ketenagalistrikan, transportasi nol emisi, Waste-To-Energy Composition (WTEC), dan Laboratorium Gasifikasi Massa.\n- SDG 16 & 17 (Kelembagaan & Kemitraan Global): Sinergi penegak hukum, Dewan Riset Nasional, dialog BUMN bersama Menteri Erick Thohir, MoU Slovak University of Technology, kerja sama energi terbarukan NEC Power Korea, kunjungan Asian Development Bank (ADB), dan kolaborasi IKPLN.",
        ].join("\n\n"),
        highlights: [
          "Dokumen lengkap 42 halaman (4.1 MB) tersimpan langsung di server lokal dengan 15 bab interaktif siap lompat halaman tanpa berpindah situs.",
          "Ekspansi program studi energi (S1 Teknik Tenaga Listrik, S1 Sistem Energi, S1 Geografi) yang melayani lebih dari 5.000 mahasiswa dan 32 laboratorium.",
          "Program unggulan Beasiswa Pemda Papua, APERTI BUMN, YBM PLN Cahaya Pintar, MBKM & Magang Reguler PLN, serta instalasi PLTS dan PLTMH di Kabupaten Bogor.",
          "Penguatan kemitraan strategis nasional dan internasional (SDG 17) meliputi MoU Slovak University of Technology, NEC Power Korea, kunjungan Asian Development Bank (ADB), dan sinergi BUMN.",
        ],
        publishedDate: "2022-11-30",
        author: "Tim SDGs Center Institut Teknologi PLN",
        coverImage: "/images/reports/cover-2022.jpg",
        previewImages: [
          "/images/reports/preview-2022-1.jpg",
          "/images/reports/preview-2022-2.jpg",
          "/images/reports/preview-2022-3.jpg",
        ],
        documentUrl: "/documents/reports/sdgs-report-itpln-2022.pdf",
        pageCount: 42,
        fileSizeLabel: "4.1 MB",
        chapters: [
          { title: "Sampul Laporan Volume 1 (2022)", page: 1 },
          { title: "Daftar Isi", page: 2 },
          { title: "Sambutan Rektor (Prof. Dr. Ir. Iwa Garniwa)", page: 3 },
          { title: "Fakta & Data ITPLN (+5.000 Mahasiswa)", page: 4 },
          { title: "Sejarah, Profil & Visi Misi ITPLN", page: 5 },
          { title: "Aktivitas & Kontribusi SDGs", page: 6 },
          { title: "SDG 1: Menghapus Kemiskinan", page: 7, sdgNumber: 1 },
          { title: "SDG 3: Kesehatan & Kesejahteraan", page: 14, sdgNumber: 3 },
          { title: "SDG 4: Pendidikan Bermutu", page: 19, sdgNumber: 4 },
          { title: "SDG 5: Kesetaraan Gender", page: 23, sdgNumber: 5 },
          { title: "SDG 7: Energi Bersih & Terjangkau", page: 25, sdgNumber: 7 },
          { title: "SDG 11: Kota & Komunitas Berkelanjutan", page: 28, sdgNumber: 11 },
          { title: "SDG 12: Konsumsi & Produksi Bertanggung Jawab", page: 32, sdgNumber: 12 },
          { title: "SDG 16: Perdamaian, Keadilan & Kelembagaan", page: 34, sdgNumber: 16 },
          { title: "SDG 17: Kemitraan untuk Mencapai Tujuan", page: 36, sdgNumber: 17 },
        ],
        sdgNumbers: [1, 3, 4, 5, 7, 11, 12, 16, 17],
        sortOrder: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "report-2023",
        slug: "2023",
        year: 2023,
        title: "SDGs Report ITPLN 2023",
        subtitle: "Bridging the Academic Gaps: Menjembatani Kesenjangan Akademik & Kontribusi Berkelanjutan ITPLN",
        theme: "Volume 1 (2023)",
        summary:
          "Laporan resmi SDGs Institut Teknologi PLN Volume 1 Tahun 2023 (46 halaman) yang memuat sambutan Rektor Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, data kelembagaan 4.229 mahasiswa dan 4 fakultas energi, program ikatan kerja, serta dokumentasi implementasi mendalam pada 9 Sasaran Pembangunan Berkelanjutan (SDG 1, 3, 4, 5, 7, 11, 12, 16, dan 17).",
        content: [
          "### Sambutan Rektor Institut Teknologi PLN",
          '"Dengan penuh rasa syukur, saya menyampaikan salam hangat kepada pembaca booklet ini. Institut Teknologi PLN (ITPLN) terus berkomitmen mendukung pencapaian Tujuan Pembangunan Berkelanjutan (SDGs) melalui pendidikan berkualitas, inovasi, dan kontribusi di sektor energi dan ketenagalistrikan." - Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, Rektor ITPLN.',
          "Sebagai institusi yang berfokus pada industri ketenagalistrikan, ITPLN mencetak sumber daya manusia unggul yang mampu bersaing secara global serta mendukung agenda transisi energi berkelanjutan. Transformasi penerimaan mahasiswa baru dan kolaborasi erat bersama PT PLN (Persero) serta mitra strategis menjadi fondasi percepatan dampak nyata kampus.",
          "### Profil Kelembagaan, Fakultas & Statistik Mahasiswa",
          "Berawal dari STT-PLN pada tahun 1998 di bawah Yayasan Pendidikan dan Kesejahteraan PLN (YPK-PLN) hingga bertransformasi menjadi Institut Teknologi PLN pada Januari 2020, ITPLN menyelenggarakan pendidikan akademik dan vokasi melalui empat fakultas utama: Fakultas Ketenagalistrikan dan Energi Terbarukan (FKET), Fakultas Teknologi dan Bisnis Energi (FTBE), Fakultas Teknologi Infrastruktur dan Kewilayahan (FTIK), serta Fakultas Telematika Energi (FTEN).",
          "Pada laporan edisi 2023 ini, ITPLN mencatat total 4.229 mahasiswa aktif yang terdiri dari 3.862 mahasiswa jenjang S1, D3, dan Kelas Karyawan S1 serta 367 mahasiswa program Magister (S2), didukung oleh Program Ikatan Kerja yang menghubungkan talenta lulusan langsung dengan ekosistem industri energi nasional.",
          "### Cakupan 9 Bab Implementasi SDGs",
          "- SDG 1 (Menghapus Kemiskinan): Program Beasiswa APERTI BUMN, YBM PLN Cahaya Pintar, dan Beasiswa Unggulan 3T.\n- SDG 3 (Kesehatan & Kesejahteraan): Layanan kesehatan civitas akademika, kolaborasi vaksinasi, dan keselamatan kampus.\n- SDG 4 (Pendidikan Bermutu): Pembelajaran lintas disiplin, inovasi laboratorium teknik, dan akses pendidikan inklusif.\n- SDG 5 (Kesetaraan Gender): Peningkatan partisipasi dan kepemimpinan perempuan di bidang STEM dan teknik.\n- SDG 7 (Energi Bersih & Terjangkau): Riset EBT, pembangkit listrik tenaga surya, dan solusi energi ramah lingkungan.\n- SDG 11 & 12 (Kota Berkelanjutan & Produksi Bertanggung Jawab): Pengelolaan sampah, waste-to-energy, dan kampus hijau.\n- SDG 16 & 17 (Kelembagaan Kuat & Kemitraan): Tata kelola institusi transparan serta jejaring kemitraan nasional dan internasional.",
        ].join("\n\n"),
        highlights: [
          "Dokumen lengkap 46 halaman (34.0 MB) berisi laporan resmi Volume 1 (2023) SDGs Center Institut Teknologi PLN yang dapat dibaca langsung secara interaktif tanpa berpindah situs.",
          "4.229 mahasiswa aktif (3.862 jenjang S1, D3, & Kelas Karyawan serta 367 Magister S2) pada 4 fakultas energi (FKET, FTBE, FTIK, FTEN) dengan dukungan Program Ikatan Kerja.",
          "Program afirmasi sosial dan pengentasan kemiskinan (SDG 1) melalui Beasiswa APERTI BUMN, YBM PLN Cahaya Pintar, dan Beasiswa Unggulan Daerah 3T.",
          "Dokumentasi terstruktur 9 bab utama mencakup SDG 1, SDG 3, SDG 4, SDG 5, SDG 7, SDG 11, SDG 12, SDG 16, dan SDG 17 lengkap dengan navigasi bab per halaman.",
        ],
        publishedDate: "2023-12-15",
        author: "Tim SDGs Center Institut Teknologi PLN",
        coverImage: "/images/reports/cover-2023.jpg",
        previewImages: [
          "/images/reports/preview-2023-1.jpg",
          "/images/reports/preview-2023-2.jpg",
          "/images/reports/preview-2023-3.jpg",
        ],
        documentUrl: "/documents/reports/sdgs-report-itpln-2023.pdf",
        pageCount: 46,
        fileSizeLabel: "34.0 MB",
        chapters: [
          { title: "Sampul Laporan Volume 1 (2023)", page: 1 },
          { title: "Daftar Isi", page: 2 },
          { title: "Sambutan Rektor (Prof. Dr. Ir. Iwa Garniwa)", page: 3 },
          { title: "Fakta & Data Fakultas ITPLN", page: 4 },
          { title: "Statistik Mahasiswa (4.229 Mahasiswa)", page: 8 },
          { title: "Sejarah, Profil & Visi Misi ITPLN", page: 9 },
          { title: "SDG 1: Menghapus Kemiskinan", page: 11, sdgNumber: 1 },
          { title: "SDG 3: Kesehatan & Kesejahteraan", page: 18, sdgNumber: 3 },
          { title: "SDG 4: Pendidikan Bermutu", page: 23, sdgNumber: 4 },
          { title: "SDG 5: Kesetaraan Gender", page: 27, sdgNumber: 5 },
          { title: "SDG 7: Energi Bersih & Terjangkau", page: 29, sdgNumber: 7 },
          { title: "SDG 11: Kota & Komunitas Berkelanjutan", page: 32, sdgNumber: 11 },
          { title: "SDG 12: Konsumsi & Produksi Bertanggung Jawab", page: 36, sdgNumber: 12 },
          { title: "SDG 16: Perdamaian, Keadilan & Kelembagaan", page: 38, sdgNumber: 16 },
          { title: "SDG 17: Kemitraan untuk Mencapai Tujuan", page: 40, sdgNumber: 17 },
        ],
        sdgNumbers: [1, 3, 4, 5, 7, 11, 12, 16, 17],
        sortOrder: 3,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "report-2024",
        slug: "2024",
        year: 2024,
        title: "SDGs Report ITPLN 2024",
        subtitle: "Volume 1 (2024): International Edition, Ekspansi 6 Unit Akademik & Kemitraan Transisi Energi Global",
        theme: "Volume 1 (2024)",
        summary:
          "Laporan resmi SDGs Institut Teknologi PLN Edisi Internasional Volume 1 Tahun 2024 (49 halaman) yang menyajikan penguatan 6 unit akademik (FKET, FTBE, FTIK termasuk S1 Teknik Lingkungan, FTEN, Sekolah Vokasi, dan Sekolah Pascasarjana dengan 4 program Magister), Program Ikatan Kerja PLN, PLTMH mahasiswa untuk 16 rumah, 2 penghargaan PKM Award 2024, sistem hibrida PLTS & mikrohidro, TKDN energi laut, hingga MoU global bersama University of Auckland, NEC Power & IAE Korea, dan UGM.",
        content: [
          "### Sambutan Rektor (International Edition 2024)",
          '"The PLN Institute of Technology (ITPLN) remains committed to supporting the achievement of the Sustainable Development Goals (SDGs) through quality education, innovation, and contributions in the energy and electricity sectors. Together, we continue to move towards an environmentally friendly, fair, and sustainable future." - Prof. Dr. Ir. Iwa Garniwa Mulyana K., MT, Rektor ITPLN.',
          "Edisi 2024 diterbitkan dalam format bilingual/internasional untuk memperkuat akuntabilitas pemeringkatan global sekaligus menampilkan transformasi penerimaan mahasiswa baru dan Program Ikatan Kerja bersama PT PLN (Persero).",
          "### Ekspansi 6 Unit Akademik: 4 Fakultas, Vokasi & Pascasarjana",
          "ITPLN menyelenggarakan pendidikan berkelanjutan melalui enam unit utama: Fakultas Ketenagalistrikan dan Energi Terbarukan (FKET), Fakultas Teknologi dan Bisnis Energi (FTBE), Fakultas Teknologi Infrastruktur dan Kewilayahan (FTIK dengan prodi S1 Teknik Sipil, S1 Geografi, dan S1 Teknik Lingkungan), Fakultas Telematika Energi (FTEN), Sekolah Vokasi (D3 Teknologi Listrik dan D3 Teknik Mesin), serta Sekolah Pascasarjana (S2 Teknik Elektro, S2 Teknik Sipil, S2 Ilmu Komputer, dan S2 Teknik Mesin).",
          "### Cakupan 9 Bab Implementasi SDGs 2024",
          "- SDG 1 (No Poverty): Beasiswa APERTI BUMN, Seminar Nasional Peran Insinyur dalam Transisi Energi, Leadership Development Program, Career Day & Studium Generale, serta Pembangkit Listrik Tenaga Mikro Hidro (PLTMH) mahasiswa yang melistriki 16 rumah warga.\n- SDG 3 (Good Health and Well-Being): Edukasi pencegahan kekerasan seksual di kampus, bantuan pangan, sosialisasi PLTS berbasis IoT, fasilitas olahraga, kawasan bebas rokok, dan layanan cek kesehatan mental gratis.\n- SDG 4 (Quality Education): Webinar akademik rutin, kolaborasi dosen bersama ITS, serta raihan dua penghargaan bergengsi pada PKM Award 2024.\n- SDG 5 (Gender Equality): Pengarusutamaan gender civitas akademika (rasio 72%/28% dan 65%/35%) menuju lingkungan STEM yang inklusif.\n- SDG 7 (Affordable and Clean Energy): Pengembangan sistem kendali hibrida tenaga surya dan mikrohidro serta kunjungan pembelajaran ke PLTS Terapung Cirata.\n- SDG 11 & 12 (Sustainable Cities & Responsible Production): Mini Museum Ketenagalistrikan, transportasi nol emisi, deklarasi Green Campus, serta diskusi strategis TKDN dan teknologi pembangkit energi laut.\n- SDG 16 & 17 (Strong Institutions & Global Partnerships): Program inkubasi Ideathon Bizincubate 2024, penandatanganan MoU bersama University of Auckland (Selandia Baru) di bidang panas bumi, kerja sama NEC Power & Institute for Advanced Engineering (IAE) Korea, serta MoU penelitian dan pengabdian bersama Universitas Gadjah Mada (UGM).",
        ].join("\n\n"),
        highlights: [
          "Dokumen lengkap 49 halaman (44.7 MB) edisi resmi terbaru 2024 yang dihosting lokal dengan 16 bab interaktif siap loncat halaman.",
          "Ekspansi 6 unit akademik termasuk prodi S1 Teknik Lingkungan (FTIK), Sekolah Vokasi, serta Sekolah Pascasarjana (S2 Teknik Elektro, Sipil, Ilmu Komputer, dan Teknik Mesin).",
          "Inovasi lapangan nyata: PLTMH mahasiswa melistriki 16 rumah, 2 penghargaan PKM Award 2024, sistem kendali hibrida surya-mikrohidro, serta kunjungan studi PLTS Cirata.",
          "Kemitraan internasional dan nasional (SDG 17): MoU geothermal bersama University of Auckland (Selandia Baru), NEC Power & IAE Korea, serta MoU riset dan PkM dengan UGM.",
        ],
        publishedDate: "2025-09-15",
        author: "Tim SDGs Center Institut Teknologi PLN",
        coverImage: "/images/reports/cover-2024.jpg",
        previewImages: [
          "/images/reports/preview-2024-1.jpg",
          "/images/reports/preview-2024-2.jpg",
          "/images/reports/preview-2024-3.jpg",
        ],
        documentUrl: "/documents/reports/sdgs-report-itpln-2024.pdf",
        pageCount: 49,
        fileSizeLabel: "44.7 MB",
        chapters: [
          { title: "Sampul Laporan Volume 1 (2024)", page: 1 },
          { title: "Daftar Isi (Table of Contents)", page: 2 },
          { title: "Sambutan Rektor (Prof. Dr. Ir. Iwa Garniwa)", page: 3 },
          { title: "Facts & Data: 4 Fakultas, Vokasi & Pascasarjana", page: 4 },
          { title: "Program Ikatan Kerja ITPLN & PLN", page: 7 },
          { title: "Statistik Mahasiswa ITPLN", page: 8 },
          { title: "Sejarah, Profil & Visi Misi ITPLN", page: 9 },
          { title: "SDG 1: No Poverty (Menghapus Kemiskinan)", page: 11, sdgNumber: 1 },
          { title: "SDG 3: Good Health and Well-Being", page: 18, sdgNumber: 3 },
          { title: "SDG 4: Quality Education (Pendidikan Bermutu)", page: 23, sdgNumber: 4 },
          { title: "SDG 5: Gender Equality (Kesetaraan Gender)", page: 27, sdgNumber: 5 },
          { title: "SDG 7: Affordable and Clean Energy", page: 29, sdgNumber: 7 },
          { title: "SDG 11: Sustainable Cities & Communities", page: 33, sdgNumber: 11 },
          { title: "SDG 12: Responsible Consumption & Production", page: 39, sdgNumber: 12 },
          { title: "SDG 16: Peace, Justice & Strong Institutions", page: 41, sdgNumber: 16 },
          { title: "SDG 17: Partnerships for the Goals", page: 43, sdgNumber: 17 },
        ],
        sdgNumbers: [1, 3, 4, 5, 7, 11, 12, 16, 17],
        sortOrder: 4,
        createdAt: now,
        updatedAt: now,
      },
    ],
    auditLogs: [],
  };
}
