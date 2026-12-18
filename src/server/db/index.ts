import { localCmsRepository } from "./localRepository";
import {
  getPostgresSafeInfo,
  isPostgresConfigured,
} from "./postgres";
import { postgresCmsRepository } from "./postgresRepository";
import type {
  AdminUserRecord,
  CampusProfileRecord,
  CmsDatabase,
  HeroSlideRecord,
  NewsArticleRecord,
  PartnerRecord,
  PublicCmsState,
  RankingsSectionRecord,
  SdgGoalRecord,
  SdgReportRecord,
  SiteSettingsRecord,
  StatCounterRecord,
} from "./types";

export interface CmsRepository {
  getDriverName(): "local" | "postgres";
  getPublicState(): Promise<PublicCmsState>;
  getFullDatabase(): Promise<CmsDatabase>;
  getSdgByNumber(goalNumber: number): Promise<SdgGoalRecord | null>;
  authenticateAdmin(
    username: string,
    password: string
  ): Promise<AdminUserRecord | null>;
  changeAdminPassword(
    username: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }>;
  updateRankings(
    username: string,
    rankings: RankingsSectionRecord,
    summary: string
  ): Promise<RankingsSectionRecord>;
  updateSdgGoal(
    username: string,
    goalNumber: number,
    updatedGoal: SdgGoalRecord,
    summary: string
  ): Promise<SdgGoalRecord>;
  updateHeroSlides(
    username: string,
    slides: HeroSlideRecord[],
    summary: string
  ): Promise<HeroSlideRecord[]>;
  updateCampusProfile(
    username: string,
    profile: CampusProfileRecord,
    summary: string
  ): Promise<CampusProfileRecord>;
  updateStats(
    username: string,
    stats: StatCounterRecord[],
    summary: string
  ): Promise<StatCounterRecord[]>;
  updatePartners(
    username: string,
    partners: PartnerRecord[],
    summary: string
  ): Promise<PartnerRecord[]>;
  updateSiteSettings(
    username: string,
    settings: SiteSettingsRecord,
    summary: string
  ): Promise<SiteSettingsRecord>;
  upsertNewsArticle(
    username: string,
    article: Omit<NewsArticleRecord, "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ): Promise<NewsArticleRecord>;
  upsertSyncedNewsArticles(
    articles: NewsArticleRecord[],
    triggerSource?: string
  ): Promise<NewsArticleRecord[]>;
  deleteNewsArticle(
    username: string,
    newsId: string
  ): Promise<{ deleted: boolean; title?: string }>;
  upsertReport(
    username: string,
    report: Omit<SdgReportRecord, "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ): Promise<SdgReportRecord>;
  deleteReport(
    username: string,
    reportId: string
  ): Promise<{ deleted: boolean; title?: string }>;
}

export function getDatabaseConfigStatus() {
  const postgresActive = isPostgresConfigured();
  const activeDriver = postgresActive
    ? "postgres"
    : process.env.DB_DRIVER === "mysql"
      ? "mysql"
      : "local";
  return {
    activeDriver,
    localFilePath: "data/sdgs-cms.json",
    mysqlSchemaPath: "src/server/db/schema.sql",
    postgresSchemaPath: "src/server/db/postgres-schema.sql",
    postgresConfig: getPostgresSafeInfo(),
    mysqlConfig: {
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || "3306"),
      database: process.env.MYSQL_DATABASE || "sdgs_itpln",
      user: process.env.MYSQL_USER || "root",
      hasPassword: Boolean(process.env.MYSQL_PASSWORD),
    },
  };
}

export function getCmsRepository(): CmsRepository {
  if (isPostgresConfigured()) {
    return postgresCmsRepository;
  }
  return localCmsRepository;
}
