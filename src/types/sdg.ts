/**
 * ==============================================================================
 * SDGs Center ITPLN (Institut Teknologi PLN) - Data Architecture & Type Schemas
 * ==============================================================================
 * Schema terstruktur untuk integrasi Frontend & Admin Dashboard CMS.
 * Disusun berdasarkan prinsip Human-Crafted Code, Institutional Academic Style,
 * dan standar pelaporan PBB serta THE (Times Higher Education) Impact Rankings.
 */

// ------------------------------------------------------------------------------
// 1. Core SDG Identifiers & Color Tokens
// ------------------------------------------------------------------------------

export type SDGGoalNumber =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17;

export type SDGPriorityLevel = "flagship" | "strategic" | "supporting";

export interface SDGColorToken {
  /** Kode Hex Resmi PBB */
  hex: string;
  /** Warna teks kontras tinggi untuk memenuhi WCAG AA (>= 4.5:1) */
  contrastText: "#FFFFFF" | "#0F172A";
  /** Warna tint lembut untuk latar belakang badge dan aksen non-slop */
  lightHex: string;
}

export interface SDGTarget {
  id: string;
  /** Kode target resmi PBB, e.g. "7.2" */
  code: string;
  title: string;
  description: string;
  /** Korelasi target dengan program atau capaian di ITPLN */
  itplnAlignment: string;
  indicatorCount: number;
}

export type InitiativeType =
  | "transisi_energi"
  | "riset_terapan"
  | "pengabdian_masyarakat"
  | "kampus_hijau"
  | "inovasi_mahasiswa";

export interface SDGInitiative {
  id: string;
  title: string;
  type: InitiativeType;
  year: number;
  leadUnit: string; // e.g. "Fakultas Ketenagalistrikan dan Energi Terbarukan"
  summary: string;
  impactMetric?: string;
  partnerName?: string;
  documentUrl?: string;
}

export interface FacultyLead {
  name: string;
  academicTitle: string;
  faculty: string;
  email?: string;
  avatarUrl?: string;
}

export interface SDGGoalStats {
  researchPublicationsCount: number;
  communityProjectsCount: number;
  patentsCount: number;
  activePartnershipsCount: number;
  theImpactScore?: number;
}

export interface SDGGoal {
  number: SDGGoalNumber;
  code: string; // e.g. "SDG-07"
  nameId: string; // e.g. "Energi Bersih dan Terjangkau"
  nameEn: string; // e.g. "Affordable and Clean Energy"
  shortName: string;
  tagline: string;
  description: string;
  /** Narasi komitmen dan korelasi spesifik institusi ITPLN */
  itplnCommitmentStatement: string;
  color: SDGColorToken;
  iconSvgUrl: string;
  /** Foto resolusi tinggi monochrome untuk idle-state kartu (BINUS style) */
  monochromeCoverUrl: string;
  /** Foto resolusi tinggi full color untuk active/hover state kartu */
  colorCoverUrl: string;
  /** Prioritas peran ITPLN: SDG 7, 9, 13 adalah Flagship Transisi Energi */
  itplnPriority: SDGPriorityLevel;
  stats: SDGGoalStats;
  targets: SDGTarget[];
  flagshipInitiatives: SDGInitiative[];
  facultyLeads: FacultyLead[];
  isActive: boolean;
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// 2. Banner Hero Schema (Admin Dashboard Managed)
// ------------------------------------------------------------------------------

export interface HeroBannerCTA {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface HeroFeaturedMetric {
  value: string;
  unit: string;
  label: string;
}

export interface HeroBanner {
  id: string;
  badgeText: string; // e.g. "Pusat Keunggulan Transisi Energi Nasional"
  title: string;
  titleHighlight: string; // Bagian teks dengan aksen Electric Cyan ITPLN
  subtitle: string;
  primaryCta: HeroBannerCTA;
  secondaryCta?: HeroBannerCTA;
  bgImageUrl: string;
  bgOverlayOpacity: number; // 0.0 - 1.0 (default: 0.85 untuk menjaga rasio kontras teks WCAG AAA)
  targetSdgNumbers: SDGGoalNumber[];
  featuredMetric?: HeroFeaturedMetric;
  displayOrder: number;
  isPublished: boolean;
  publishStartDate?: string;
  publishEndDate?: string;
  createdAt: string;
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// 3. THE Impact Rankings & Institutional Evaluation
// ------------------------------------------------------------------------------

export interface SDGRankingScore {
  sdgNumber: SDGGoalNumber;
  sdgName: string;
  score: number; // Skala 0 - 100
  globalRankBand: string; // e.g. "101-200"
  isMandatorySDG17: boolean;
  isTopScoringGoal: boolean;
}

export interface HistoricalRankingTrend {
  year: number;
  overallScore: number;
  globalRankBand: string;
  nationalRankBand?: string;
}

export interface THEImpactRanking {
  id: string;
  editionYear: number;
  institutionName: string; // "Institut Teknologi PLN"
  globalRankBand: string; // e.g. "601-800"
  nationalRankBand: string; // e.g. "Peringkat 18 Perguruan Tinggi Nasional"
  overallScore: number; // Total komposit skor THE Impact
  evaluationStatus: "published" | "submitted" | "internal_audit";
  executiveSummary: string;
  methodologyOverview: string;
  officialCertificateUrl?: string;
  reportPdfUrl?: string;
  sdgScores: SDGRankingScore[];
  historicalTrends: HistoricalRankingTrend[];
  verifiedAt: string;
  verifiedBy: string;
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// 4. Capaian Metrics Schema (Infografis Bersih ala Telkom University)
// ------------------------------------------------------------------------------

export type MetricPillar =
  | "transisi_energi"
  | "riset_inovasi"
  | "pengabdian_masyarakat"
  | "kampus_berkelanjutan"
  | "tata_kelola_kolaborasi";

export type MetricTrend = "positive" | "neutral" | "negative";

export interface CapaianMetric {
  id: string;
  pillar: MetricPillar;
  title: string;
  displayValue: string; // e.g. "1.25 MWp", "342+", "92.4%"
  numericValue: number;
  unit: string; // e.g. "MWp", "Judul Riset", "%"
  baselineYear?: number;
  reportingYear: number;
  targetYear?: number;
  targetValue?: number;
  trend: MetricTrend;
  trendPercentage?: number; // e.g. +18.5
  trendContextText?: string; // e.g. "Peningkatan kapasitas PLTS Kampus dibanding 2023"
  description: string;
  verificationSource: string; // e.g. "Laporan Kinerja Rektorat & Biro Riset ITPLN"
  relatedSdgNumbers: SDGGoalNumber[];
  isFeaturedOnHome: boolean;
  displayOrder: number;
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// 5. Mitra Kerja Sama (Partnerships for the Goals)
// ------------------------------------------------------------------------------

export type PartnerCategory =
  | "bumn_pln_group"
  | "kementerian_lembaga"
  | "perguruan_tinggi_global"
  | "perguruan_tinggi_nasional"
  | "industri_energi"
  | "organisasi_non_profit";

export type AgreementType = "MoU" | "MoA" | "PKS" | "Konsorsium_Riset";

export type AgreementStatus = "active" | "renewal_process" | "completed";

export interface MitraKerjasama {
  id: string;
  name: string;
  shortName?: string; // e.g. "PLN Nusantara Power", "USAID SINAR"
  category: PartnerCategory;
  logoUrl: string;
  websiteUrl?: string;
  scopeSummary: string; // Ruang lingkup sinergi
  agreementType: AgreementType;
  agreementNumber: string;
  status: AgreementStatus;
  startDate: string;
  endDate: string;
  contributingSdgs: SDGGoalNumber[];
  keyJointProjects: string[];
  isFeaturedOnHome: boolean;
  displayOrder: number;
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// 6. Admin Dashboard & API Envelope Types
// ------------------------------------------------------------------------------

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
  timestamp: string;
}

export interface AdminAuditTrail {
  id: string;
  userId: string;
  userName: string;
  action: "create" | "update" | "delete" | "publish" | "unpublish";
  entityType: "hero_banner" | "the_impact" | "metric" | "partner" | "sdg_goal";
  entityId: string;
  summary: string;
  timestamp: string;
}

export interface QueryFilters {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  status?: string;
  sdgNumber?: SDGGoalNumber;
  category?: string;
}

