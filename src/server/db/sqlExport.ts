import fs from "node:fs";
import path from "node:path";
import type { CmsDatabase } from "./types";

function sqlStr(value: string | undefined | null): string {
  if (value === undefined || value === null) return "NULL";
  const escaped = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
  return `'${escaped}'`;
}

function sqlDate(iso: string | undefined): string {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return sqlStr(safe.toISOString().slice(0, 23).replace("T", " "));
}

export function buildMySqlMigrationSql(db: CmsDatabase): string {
  const schemaPath = path.resolve(process.cwd(), "src/server/db/schema.sql");
  const schemaHeader = fs.existsSync(schemaPath)
    ? fs.readFileSync(schemaPath, "utf8")
    : "";

  const lines: string[] = [
    schemaHeader.trim(),
    "",
    "-- Data Snapshot Exported from Local CMS Store",
    `-- Version: ${db.version} | Updated: ${db.updatedAt}`,
    "SET FOREIGN_KEY_CHECKS = 0;",
    "TRUNCATE TABLE sdg_policies;",
    "TRUNCATE TABLE sdg_facilities;",
    "TRUNCATE TABLE sdg_programs;",
    "TRUNCATE TABLE sdg_goals;",
    "TRUNCATE TABLE news_articles;",
    "TRUNCATE TABLE sdg_reports;",
    "TRUNCATE TABLE partners;",
    "TRUNCATE TABLE stats_counters;",
    "TRUNCATE TABLE rankings_sdg;",
    "TRUNCATE TABLE rankings_overall;",
    "TRUNCATE TABLE hero_slides;",
    "TRUNCATE TABLE site_settings;",
    "TRUNCATE TABLE admin_users;",
    "SET FOREIGN_KEY_CHECKS = 1;",
    "",
  ];

  for (const user of db.adminUsers) {
    lines.push(
      `INSERT INTO admin_users (id, username, display_name, password_hash, role, updated_at) VALUES (${sqlStr(user.id)}, ${sqlStr(user.username)}, ${sqlStr(user.displayName)}, ${sqlStr(user.passwordHash)}, ${sqlStr(user.role)}, ${sqlDate(user.updatedAt)});`
    );
  }

  const s = db.siteSettings;
  const rankingsMeta = {
    tag: db.rankings.tag,
    tagEn: db.rankings.tagEn,
    title: db.rankings.title,
    titleEn: db.rankings.titleEn,
    description: db.rankings.description,
    descriptionEn: db.rankings.descriptionEn,
    sdgSectionEyebrow: db.rankings.sdgSectionEyebrow,
    sdgSectionTitle: db.rankings.sdgSectionTitle,
    sdgSectionDescription: db.rankings.sdgSectionDescription,
  };

  lines.push(
    `INSERT INTO site_settings (id, version, institution_name, institution_name_en, brand_title, brand_accent, campus_title, campus_address, campus_address_en, email, phone, footer_strip, footer_strip_en, footer_description, accreditations_json, campus_profile_json, rankings_meta_json, updated_at) VALUES (1, ${db.version}, ${sqlStr(s.institutionName)}, ${sqlStr(s.institutionNameEn)}, ${sqlStr(s.brandTitle)}, ${sqlStr(s.brandAccent)}, ${sqlStr(s.campusTitle)}, ${sqlStr(s.campusAddress)}, ${sqlStr(s.campusAddressEn)}, ${sqlStr(s.email)}, ${sqlStr(s.phone)}, ${sqlStr(s.footerStrip)}, ${sqlStr(s.footerStripEn)}, ${sqlStr(s.footerDescription)}, ${sqlStr(JSON.stringify(s.accreditations))}, ${sqlStr(JSON.stringify(db.campusProfile))}, ${sqlStr(JSON.stringify(rankingsMeta))}, ${sqlDate(db.updatedAt)});`
  );

  for (const slide of db.heroSlides) {
    lines.push(
      `INSERT INTO hero_slides (id, category, category_en, headline, headline_en, subheadline, subheadline_en, cta_text, cta_text_en, cta_url, secondary_cta_text, secondary_cta_text_en, secondary_cta_url, image, sort_order) VALUES (${sqlStr(slide.id)}, ${sqlStr(slide.category)}, ${sqlStr(slide.categoryEn)}, ${sqlStr(slide.headline)}, ${sqlStr(slide.headlineEn)}, ${sqlStr(slide.subheadline)}, ${sqlStr(slide.subheadlineEn)}, ${sqlStr(slide.ctaText)}, ${sqlStr(slide.ctaTextEn)}, ${sqlStr(slide.ctaUrl)}, ${sqlStr(slide.secondaryCtaText)}, ${sqlStr(slide.secondaryCtaTextEn)}, ${sqlStr(slide.secondaryCtaUrl)}, ${sqlStr(slide.image)}, ${slide.sortOrder});`
    );
  }

  for (const rank of db.rankings.overallRanks) {
    lines.push(
      `INSERT INTO rankings_overall (id, title, target_number, scope, label, bg_color, border_color, sort_order) VALUES (${sqlStr(rank.id)}, ${sqlStr(rank.title)}, ${rank.targetNumber}, ${sqlStr(rank.scope)}, ${sqlStr(rank.label)}, ${sqlStr(rank.bgColor)}, ${sqlStr(rank.borderColor)}, ${rank.sortOrder});`
    );
  }

  for (const sdgRank of db.rankings.sdgRanks) {
    lines.push(
      `INSERT INTO rankings_sdg (id, sdg_number, title, target_number, scope, subtext, label, bg_color, sort_order) VALUES (${sqlStr(sdgRank.id)}, ${sdgRank.sdgNumber}, ${sqlStr(sdgRank.title)}, ${sdgRank.targetNumber}, ${sqlStr(sdgRank.scope)}, ${sqlStr(sdgRank.subtext)}, ${sqlStr(sdgRank.label)}, ${sqlStr(sdgRank.bgColor)}, ${sdgRank.sortOrder});`
    );
  }

  for (const stat of db.stats) {
    lines.push(
      `INSERT INTO stats_counters (id, target, suffix, title, title_en, subtitle, subtitle_en, sort_order) VALUES (${sqlStr(stat.id)}, ${stat.target}, ${sqlStr(stat.suffix)}, ${sqlStr(stat.title)}, ${sqlStr(stat.titleEn)}, ${sqlStr(stat.subtitle)}, ${sqlStr(stat.subtitleEn)}, ${stat.sortOrder});`
    );
  }

  for (const partner of db.partners) {
    lines.push(
      `INSERT INTO partners (id, name, short_name, category, accent_color, website_url, sort_order) VALUES (${sqlStr(partner.id)}, ${sqlStr(partner.name)}, ${sqlStr(partner.shortName)}, ${sqlStr(partner.category)}, ${sqlStr(partner.accentColor)}, ${sqlStr(partner.websiteUrl)}, ${partner.sortOrder});`
    );
  }

  for (const g of db.sdgGoals) {
    lines.push(
      `INSERT INTO sdg_goals (goal_number, code, name, name_id, color_hex, is_dark_text, mandate, actions, publications, image, icon, priority_flag, un_mandate_title, un_mandate_description, official_source_url, university_program_summary, programs_eyebrow, programs_title, programs_description, facilities_eyebrow, facilities_title, facilities_description, policies_eyebrow, policies_title, updated_at) VALUES (${g.number}, ${sqlStr(g.code)}, ${sqlStr(g.name)}, ${sqlStr(g.nameId)}, ${sqlStr(g.colorHex)}, ${g.isDarkText ? 1 : 0}, ${sqlStr(g.mandate)}, ${g.actions}, ${g.publications}, ${sqlStr(g.image)}, ${sqlStr(g.icon)}, ${g.priorityFlag ? 1 : 0}, ${sqlStr(g.unMandateTitle)}, ${sqlStr(g.unMandateDescription)}, ${sqlStr(g.officialSourceUrl)}, ${sqlStr(g.universityProgramSummary)}, ${sqlStr(g.programsEyebrow)}, ${sqlStr(g.programsTitle)}, ${sqlStr(g.programsDescription)}, ${sqlStr(g.facilitiesEyebrow)}, ${sqlStr(g.facilitiesTitle)}, ${sqlStr(g.facilitiesDescription)}, ${sqlStr(g.policiesEyebrow)}, ${sqlStr(g.policiesTitle)}, ${sqlDate(g.updatedAt)});`
    );

    g.programs.forEach((p, idx) => {
      lines.push(
        `INSERT INTO sdg_programs (id, goal_number, title, category, provider, description, highlights_json, source_url, sort_order) VALUES (${sqlStr(p.id)}, ${g.number}, ${sqlStr(p.title)}, ${sqlStr(p.category)}, ${sqlStr(p.provider)}, ${sqlStr(p.description)}, ${sqlStr(JSON.stringify(p.highlights))}, ${sqlStr(p.sourceUrl)}, ${idx + 1});`
      );
    });

    g.facilities.forEach((f, idx) => {
      lines.push(
        `INSERT INTO sdg_facilities (id, goal_number, title, tag, sub_label, description, impact, source_url, sort_order) VALUES (${sqlStr(f.id)}, ${g.number}, ${sqlStr(f.title)}, ${sqlStr(f.tag)}, ${sqlStr(f.subLabel)}, ${sqlStr(f.description)}, ${sqlStr(f.impact)}, ${sqlStr(f.sourceUrl)}, ${idx + 1});`
      );
    });

    g.policies.forEach((pol, idx) => {
      lines.push(
        `INSERT INTO sdg_policies (id, goal_number, title, description, sort_order) VALUES (${sqlStr(pol.id)}, ${g.number}, ${sqlStr(pol.title)}, ${sqlStr(pol.description)}, ${idx + 1});`
      );
    });
  }

  for (const item of db.news || []) {
    lines.push(
      `INSERT INTO news_articles (id, slug, title, category, summary, content, published_date, author, image, gallery_images_json, tags_json, source_url, sdg_numbers_json, show_on_rankings, created_at, updated_at) VALUES (${sqlStr(item.id)}, ${sqlStr(item.slug || item.id)}, ${sqlStr(item.title)}, ${sqlStr(item.category)}, ${sqlStr(item.summary)}, ${sqlStr(item.content)}, ${sqlStr(item.publishedDate)}, ${sqlStr(item.author)}, ${sqlStr(item.image)}, ${sqlStr(JSON.stringify(item.galleryImages || []))}, ${sqlStr(JSON.stringify(item.tags || []))}, ${sqlStr(item.sourceUrl)}, ${sqlStr(JSON.stringify(item.sdgNumbers))}, ${item.showOnRankings ? 1 : 0}, ${sqlDate(item.createdAt)}, ${sqlDate(item.updatedAt)});`
    );
  }

  for (const report of db.reports || []) {
    lines.push(
      `INSERT INTO sdg_reports (id, slug, year, title, subtitle, theme, summary, content, highlights_json, published_date, author, cover_image, document_url, page_count, file_size_label, chapters_json, sdg_numbers_json, sort_order, created_at, updated_at) VALUES (${sqlStr(report.id)}, ${sqlStr(report.slug)}, ${report.year}, ${sqlStr(report.title)}, ${sqlStr(report.subtitle)}, ${sqlStr(report.theme)}, ${sqlStr(report.summary)}, ${sqlStr(report.content)}, ${sqlStr(JSON.stringify(report.highlights || []))}, ${sqlStr(report.publishedDate)}, ${sqlStr(report.author)}, ${sqlStr(report.coverImage)}, ${sqlStr(report.documentUrl)}, ${report.pageCount ? report.pageCount : "NULL"}, ${sqlStr(report.fileSizeLabel)}, ${sqlStr(JSON.stringify(report.chapters || []))}, ${sqlStr(JSON.stringify(report.sdgNumbers || []))}, ${report.sortOrder}, ${sqlDate(report.createdAt)}, ${sqlDate(report.updatedAt)});`
    );
  }

  return `${lines.join("\n")}\n`;
}
