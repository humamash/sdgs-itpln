-- Skema Database MySQL 8.0 untuk Portal & Admin Dashboard SDGs Center ITPLN
-- Jalankan skrip ini saat mengaktifkan DB_DRIVER=mysql di file .env

CREATE DATABASE IF NOT EXISTS sdgs_itpln
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sdgs_itpln;

CREATE TABLE IF NOT EXISTS admin_users (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin') NOT NULL DEFAULT 'admin',
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  version BIGINT UNSIGNED NOT NULL DEFAULT 1,
  institution_name VARCHAR(150) NOT NULL,
  institution_name_en VARCHAR(150) NOT NULL,
  brand_title VARCHAR(100) NOT NULL,
  brand_accent VARCHAR(100) NOT NULL,
  campus_title VARCHAR(150) NOT NULL,
  campus_address TEXT NOT NULL,
  campus_address_en TEXT NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(80) NOT NULL,
  footer_strip TEXT NOT NULL,
  footer_strip_en TEXT NOT NULL,
  footer_description TEXT NOT NULL,
  accreditations_json JSON NOT NULL,
  campus_profile_json JSON NOT NULL,
  rankings_meta_json JSON NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hero_slides (
  id VARCHAR(64) PRIMARY KEY,
  category VARCHAR(150) NOT NULL,
  category_en VARCHAR(150) NOT NULL,
  headline VARCHAR(255) NOT NULL,
  headline_en VARCHAR(255) NOT NULL,
  subheadline TEXT NOT NULL,
  subheadline_en TEXT NOT NULL,
  cta_text VARCHAR(100) NOT NULL,
  cta_text_en VARCHAR(100) NOT NULL,
  cta_url VARCHAR(255) NOT NULL,
  secondary_cta_text VARCHAR(100) NOT NULL DEFAULT '',
  secondary_cta_text_en VARCHAR(100) NOT NULL DEFAULT '',
  secondary_cta_url VARCHAR(255) NOT NULL DEFAULT '',
  image VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rankings_overall (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  target_number INT NOT NULL,
  scope VARCHAR(120) NOT NULL,
  label VARCHAR(150) NOT NULL,
  bg_color VARCHAR(16) NOT NULL,
  border_color VARCHAR(16) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rankings_sdg (
  id VARCHAR(64) PRIMARY KEY,
  sdg_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  target_number INT NOT NULL,
  scope VARCHAR(80) NOT NULL,
  subtext VARCHAR(80) NOT NULL,
  label VARCHAR(200) NOT NULL,
  bg_color VARCHAR(16) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stats_counters (
  id VARCHAR(64) PRIMARY KEY,
  target INT NOT NULL,
  suffix VARCHAR(20) NOT NULL DEFAULT '',
  title VARCHAR(120) NOT NULL,
  title_en VARCHAR(120) NOT NULL,
  subtitle VARCHAR(150) NOT NULL,
  subtitle_en VARCHAR(150) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS partners (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  short_name VARCHAR(40) NOT NULL,
  category VARCHAR(120) NOT NULL,
  accent_color VARCHAR(16) NOT NULL,
  website_url VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sdg_goals (
  goal_number TINYINT UNSIGNED PRIMARY KEY,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(120) NOT NULL,
  name_id VARCHAR(120) NOT NULL,
  color_hex VARCHAR(16) NOT NULL,
  is_dark_text TINYINT(1) NOT NULL DEFAULT 0,
  mandate TEXT NOT NULL,
  actions INT NOT NULL DEFAULT 0,
  publications INT NOT NULL DEFAULT 0,
  image VARCHAR(255) NOT NULL,
  icon VARCHAR(255) NOT NULL,
  priority_flag TINYINT(1) NOT NULL DEFAULT 0,
  un_mandate_title VARCHAR(255) NOT NULL,
  un_mandate_description TEXT NOT NULL,
  official_source_url VARCHAR(255) NULL,
  university_program_summary TEXT NOT NULL,
  programs_eyebrow VARCHAR(150) NOT NULL,
  programs_title VARCHAR(255) NOT NULL,
  programs_description TEXT NOT NULL,
  facilities_eyebrow VARCHAR(150) NOT NULL,
  facilities_title VARCHAR(255) NOT NULL,
  facilities_description TEXT NOT NULL,
  policies_eyebrow VARCHAR(150) NOT NULL,
  policies_title VARCHAR(255) NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sdg_programs (
  id VARCHAR(80) PRIMARY KEY,
  goal_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(150) NOT NULL,
  provider VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  highlights_json JSON NOT NULL,
  source_url VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_sdg_programs_goal
    FOREIGN KEY (goal_number) REFERENCES sdg_goals (goal_number) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sdg_facilities (
  id VARCHAR(80) PRIMARY KEY,
  goal_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  tag VARCHAR(150) NOT NULL,
  sub_label VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  impact TEXT NOT NULL,
  source_url VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_sdg_facilities_goal
    FOREIGN KEY (goal_number) REFERENCES sdg_goals (goal_number) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sdg_policies (
  id VARCHAR(80) PRIMARY KEY,
  goal_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_sdg_policies_goal
    FOREIGN KEY (goal_number) REFERENCES sdg_goals (goal_number) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_articles (
  id VARCHAR(80) PRIMARY KEY,
  slug VARCHAR(160) NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(120) NOT NULL,
  summary TEXT NOT NULL,
  content LONGTEXT NOT NULL,
  published_date DATE NOT NULL,
  author VARCHAR(150) NOT NULL,
  image VARCHAR(255) NOT NULL DEFAULT '',
  gallery_images_json JSON NULL,
  tags_json JSON NULL,
  source_url VARCHAR(255) NULL,
  sdg_numbers_json JSON NOT NULL,
  show_on_rankings TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sdg_reports (
  id VARCHAR(80) PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  year INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NOT NULL DEFAULT '',
  theme VARCHAR(200) NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  content LONGTEXT NOT NULL,
  highlights_json JSON NOT NULL,
  published_date DATE NOT NULL,
  author VARCHAR(150) NOT NULL,
  cover_image VARCHAR(255) NOT NULL DEFAULT '',
  document_url VARCHAR(255) NULL,
  page_count INT NULL,
  file_size_label VARCHAR(40) NULL,
  chapters_json JSON NULL,
  sdg_numbers_json JSON NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(80) NOT NULL,
  action ENUM('login', 'update', 'create', 'delete', 'password_change') NOT NULL,
  section VARCHAR(80) NOT NULL,
  summary TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
