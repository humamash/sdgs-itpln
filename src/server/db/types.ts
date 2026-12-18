export interface AdminUserRecord {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string;
  role: "admin";
  updatedAt: string;
}

export type FooterContactIcon =
  | "info"
  | "phone"
  | "mail"
  | "location"
  | "globe"
  | "chat";

export interface FooterContactItem {
  id: string;
  label: string;
  value: string;
  href?: string;
  icon: FooterContactIcon;
}

export interface SiteSettingsRecord {
  institutionName: string;
  institutionNameEn: string;
  brandTitle: string;
  brandAccent: string;
  campusTitle: string;
  campusAddress: string;
  campusAddressEn: string;
  secondCampusTitle?: string;
  secondCampusTitleEn?: string;
  secondCampusAddress?: string;
  secondCampusAddressEn?: string;
  secondCampusPhone?: string;
  secondCampusEmail?: string;
  secondCampusPrograms?: string[];
  email: string;
  phone: string;
  fax?: string;
  extraContacts?: FooterContactItem[];
  heroLogo?: string;
  navbarLogo?: string;
  faviconLogo?: string;
  footerLogo?: string;
  footerStrip: string;
  footerStripEn: string;
  footerDescription: string;
  accreditations: string[];
}

export interface HeroSlideRecord {
  id: string;
  category: string;
  categoryEn: string;
  headline: string;
  headlineEn: string;
  subheadline: string;
  subheadlineEn: string;
  ctaText: string;
  ctaTextEn: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaTextEn: string;
  secondaryCtaUrl: string;
  image: string;
  sortOrder: number;
}

export interface CampusFeatureRecord {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
}

export interface CampusProfileRecord {
  tag: string;
  tagEn: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  image: string;
  imageAlt: string;
  captionPrefix: string;
  captionPrefixEn: string;
  captionText: string;
  captionTextEn: string;
  ctaLabel: string;
  ctaLabelEn: string;
  features: CampusFeatureRecord[];
}

export interface OverallRankRecord {
  id: string;
  title: string;
  targetNumber: number;
  scope: string;
  label: string;
  bgColor: string;
  borderColor: string;
  sortOrder: number;
}

export interface SdgRankRecord {
  id: string;
  sdgNumber: number;
  title: string;
  targetNumber: number;
  scope: string;
  subtext: string;
  label: string;
  bgColor: string;
  sortOrder: number;
}

export interface RankingsSectionRecord {
  tag: string;
  tagEn: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  sdgSectionEyebrow: string;
  sdgSectionTitle: string;
  sdgSectionDescription: string;
  overallRanks: OverallRankRecord[];
  sdgRanks: SdgRankRecord[];
}

export interface StatCounterRecord {
  id: string;
  target: number;
  suffix: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  sortOrder: number;
}

export interface PartnerRecord {
  id: string;
  name: string;
  shortName: string;
  category: string;
  accentColor: string;
  logo?: string;
  websiteUrl: string;
  sortOrder: number;
}

export interface SdgProgramItem {
  id: string;
  title: string;
  category: string;
  provider: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface SdgFacilityItem {
  id: string;
  title: string;
  tag: string;
  subLabel: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SdgPolicyItem {
  id: string;
  title: string;
  description: string;
}

export interface NewsArticleRecord {
  id: string;
  slug?: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  publishedDate: string;
  author: string;
  image: string;
  galleryImages?: string[];
  tags?: string[];
  sourceUrl?: string;
  sdgNumbers: number[];
  showOnRankings: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SdgReportChapter {
  title: string;
  page: number;
  sdgNumber?: number;
}

export interface SdgReportRecord {
  id: string;
  slug: string;
  year: number;
  title: string;
  subtitle: string;
  theme: string;
  summary: string;
  content: string;
  highlights: string[];
  publishedDate: string;
  author: string;
  coverImage: string;
  previewImages?: string[];
  documentUrl?: string;
  pageCount?: number;
  fileSizeLabel?: string;
  chapters?: SdgReportChapter[];
  sdgNumbers: number[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SdgGoalRecord {
  number: number;
  code: string;
  name: string;
  nameId: string;
  colorHex: string;
  isDarkText: boolean;
  mandate: string;
  actions: number;
  publications: number;
  image: string;
  icon: string;
  priorityFlag: boolean;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  programsEyebrow: string;
  programsTitle: string;
  programsDescription: string;
  programs: SdgProgramItem[];
  facilitiesEyebrow: string;
  facilitiesTitle: string;
  facilitiesDescription: string;
  facilities: SdgFacilityItem[];
  policiesEyebrow: string;
  policiesTitle: string;
  policies: SdgPolicyItem[];
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  username: string;
  action: "login" | "update" | "create" | "delete" | "password_change";
  section: string;
  summary: string;
  createdAt: string;
}

export interface PublicCmsState {
  version: number;
  updatedAt: string;
  siteSettings: SiteSettingsRecord;
  heroSlides: HeroSlideRecord[];
  campusProfile: CampusProfileRecord;
  rankings: RankingsSectionRecord;
  stats: StatCounterRecord[];
  partners: PartnerRecord[];
  sdgGoals: SdgGoalRecord[];
  news: NewsArticleRecord[];
  reports: SdgReportRecord[];
}

export interface CmsDatabase extends PublicCmsState {
  adminUsers: AdminUserRecord[];
  auditLogs: AuditLogEntry[];
}

export type CmsSectionName =
  | "siteSettings"
  | "heroSlides"
  | "campusProfile"
  | "rankings"
  | "stats"
  | "partners"
  | "sdgGoals"
  | "news"
  | "reports";

export interface CmsUpdateEvent {
  type: "cms:update";
  version: number;
  section: CmsSectionName | "all";
  goalNumber?: number;
  updatedAt: string;
}
