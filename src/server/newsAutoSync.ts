import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getCmsRepository } from "./db";
import { isPostgresConfigured } from "./db/postgres";
import type { NewsArticleRecord } from "./db/types";
import { validateNewsArticlePayload } from "./validation";

const GLOBAL_SYNC_KEY = "__itplnSdgsNewsAutoSyncState";
const DEFAULT_WP_API_BASE = "https://itpln.ac.id/wp-json/wp/v2";
const DEFAULT_SYNC_INTERVAL_MS = 60_000;
const STALE_TRIGGER_MS = 45_000;
const TAG_CACHE_TTL_MS = 15 * 60_000;
const REQUEST_TIMEOUT_MS = 18_000;
const MAX_STORED_SUPPRESSED = 500;

interface WpTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

interface WpPost {
  id: number;
  date: string;
  date_gmt?: string;
  modified?: string;
  modified_gmt?: string;
  slug: string;
  link?: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  _embedded?: {
    "wp:term"?: WpTerm[][];
    "wp:featuredmedia"?: Array<{ source_url?: string }>;
  };
}

interface SyncLedger {
  lastCheckedAt: string | null;
  lastSyncedAt: string | null;
  lastError: string | null;
  lastAddedCount: number;
  lastAddedTitles: string[];
  totalAutoSynced: number;
  suppressedWpIds: number[];
}

export interface NewsAutoSyncStatus {
  enabled: boolean;
  syncing: boolean;
  intervalMs: number;
  sourceUrl: string;
  lastCheckedAt: string | null;
  lastSyncedAt: string | null;
  lastError: string | null;
  lastAddedCount: number;
  lastAddedTitles: string[];
  totalAutoSynced: number;
}

export interface NewsSyncResult {
  ok: boolean;
  checkedCount: number;
  addedCount: number;
  addedTitles: string[];
  error?: string;
}

interface GlobalSyncRuntime {
  started: boolean;
  timer: ReturnType<typeof setInterval> | null;
  inFlight: Promise<NewsSyncResult> | null;
  lastCheckMs: number;
  cachedSdgTagIds: number[];
  cachedSdgCatIds: number[];
  cachedTermsAt: number;
  cachedWpApiBase: string;
}

function getRuntime(): GlobalSyncRuntime {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_SYNC_KEY]) {
    g[GLOBAL_SYNC_KEY] = {
      started: false,
      timer: null,
      inFlight: null,
      lastCheckMs: 0,
      cachedSdgTagIds: [],
      cachedSdgCatIds: [971],
      cachedTermsAt: 0,
      cachedWpApiBase: "",
    } satisfies GlobalSyncRuntime;
  }
  return g[GLOBAL_SYNC_KEY] as GlobalSyncRuntime;
}

function getWpApiBase(): string {
  const custom = process.env.ITPLN_WP_API_BASE?.trim();
  return (custom || DEFAULT_WP_API_BASE).replace(/\/+$/, "");
}

function getSyncIntervalMs(): number {
  const raw = Number(process.env.ITPLN_NEWS_SYNC_INTERVAL_MS);
  if (Number.isFinite(raw) && raw >= 5_000 && raw <= 3_600_000) {
    return Math.round(raw);
  }
  return DEFAULT_SYNC_INTERVAL_MS;
}

function isSyncDisabled(): boolean {
  // NOTE: do not disable on Vercel. Production runs on Vercel, so gating on
  // process.env.VERCEL meant auto-sync never ran live and news went stale.
  // Only an explicit opt-out disables it.
  return process.env.ITPLN_DISABLE_NEWS_SYNC === "1";
}

function getSyncStateFilePath(): string {
  const custom = process.env.CMS_NEWS_SYNC_STATE_FILE;
  if (custom) return path.resolve(custom);
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "sdgs-itpln", "itpln-news-sync-state.json");
  }
  return path.resolve(process.cwd(), "data", "itpln-news-sync-state.json");
}

function getNewsUploadsDir(): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "sdgs-itpln", "uploads", "news");
  }
  return path.resolve(process.cwd(), "data", "uploads", "news");
}

function readLedger(): SyncLedger {
  const filePath = getSyncStateFilePath();
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Partial<SyncLedger>;
      return {
        lastCheckedAt: parsed.lastCheckedAt || null,
        lastSyncedAt: parsed.lastSyncedAt || null,
        lastError: parsed.lastError || null,
        lastAddedCount: Number(parsed.lastAddedCount || 0),
        lastAddedTitles: Array.isArray(parsed.lastAddedTitles)
          ? parsed.lastAddedTitles.slice(0, 10)
          : [],
        totalAutoSynced: Number(parsed.totalAutoSynced || 0),
        suppressedWpIds: Array.isArray(parsed.suppressedWpIds)
          ? parsed.suppressedWpIds.filter((n) => Number.isInteger(n))
          : [],
      };
    } catch {
      // Fallback to fresh ledger on parse failure.
    }
  }
  return {
    lastCheckedAt: null,
    lastSyncedAt: null,
    lastError: null,
    lastAddedCount: 0,
    lastAddedTitles: [],
    totalAutoSynced: 0,
    suppressedWpIds: [],
  };
}

function writeLedger(ledger: SyncLedger): void {
  const filePath = getSyncStateFilePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(ledger, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

export function markWpNewsSuppressed(newsId: string): void {
  const m = /^news-wp-(\d+)$/.exec((newsId || "").trim());
  if (!m) return;
  const wpId = Number(m[1]);
  if (!Number.isInteger(wpId)) return;
  try {
    const ledger = readLedger();
    if (!ledger.suppressedWpIds.includes(wpId)) {
      ledger.suppressedWpIds = [wpId, ...ledger.suppressedWpIds].slice(
        0,
        MAX_STORED_SUPPRESSED
      );
      writeLedger(ledger);
    }
  } catch {
    // Non-fatal if state write fails.
  }
}

function decodeHtml(str = ""): string {
  return str
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      const code = parseInt(h, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&lsquo;/g, "‘")
    .replace(/&rsquo;/g, "’")
    .replace(/&hellip;/g, "...")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, " ")
    .trim();
}

function stripTagsPreserveNewlines(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, ""))
    .replace(/\u00a0/g, " ")
    .replace(/\n{3,}/g, "\n\n");
}

function normTitle(s = ""): string {
  return decodeHtml(s)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function jaccardSimilarity(a: string, b: string): number {
  const sa = new Set(normTitle(a).split(" ").filter((w) => w.length > 2));
  const sb = new Set(normTitle(b).split(" ").filter((w) => w.length > 2));
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const w of sa) {
    if (sb.has(w)) inter++;
  }
  return inter / (sa.size + sb.size - inter);
}

function normalizeImageKey(rawUrl = ""): string {
  try {
    const u = new URL(rawUrl);
    return (u.origin + u.pathname)
      .replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "")
      .replace(/-scaled(?=\.[a-z0-9]+$)/i, "");
  } catch {
    return rawUrl.split("?")[0].replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "");
  }
}

function pickBestImageUrl(imgTagOrUrl: string): string {
  if (!imgTagOrUrl.includes("<")) return imgTagOrUrl;
  const srcMatch = /\bsrc=["']([^"']+)["']/i.exec(imgTagOrUrl);
  const srcsetMatch = /\bsrcset=["']([^"']+)["']/i.exec(imgTagOrUrl);
  let bestUrl = srcMatch ? decodeHtml(srcMatch[1].trim()) : "";
  if (srcsetMatch) {
    let maxW = 0;
    for (const part of srcsetMatch[1].split(",")) {
      const m = /^\s*(\S+)\s+(\d+)w\s*$/.exec(part);
      if (m && Number(m[2]) > maxW) {
        maxW = Number(m[2]);
        bestUrl = decodeHtml(m[1].trim());
      }
    }
  }
  return bestUrl;
}

function detectImageExtension(buf: Buffer, urlPath: string): string {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return ".jpg";
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return ".png";
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }
  if (buf.length >= 6 && buf.subarray(0, 3).toString("ascii") === "GIF") {
    return ".gif";
  }
  const ext = path.extname(urlPath).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) return ext;
  return ".jpg";
}

async function downloadNewsImage(rawUrl: string, slug: string): Promise<string | null> {
  const cleanUrl = decodeHtml(rawUrl.trim());
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(cleanUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  const hash = crypto
    .createHash("md5")
    .update(normalizeImageKey(cleanUrl))
    .digest("hex")
    .slice(0, 8);
  const prefix =
    slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "news";

  const uploadsDir = getNewsUploadsDir();
  fs.mkdirSync(uploadsDir, { recursive: true });

  // Reuse already-downloaded file regardless of detected image extension
  for (const candExt of [".jpg", ".jpeg", ".png", ".webp", ".gif"]) {
    const existingName = `${prefix}-${hash}${candExt}`;
    const existingFull = path.join(uploadsDir, existingName);
    if (fs.existsSync(existingFull) && fs.statSync(existingFull).size >= 300) {
      return `/uploads/news/${existingName}`;
    }
  }

  const unresized = cleanUrl.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "");
  const candidates = unresized !== cleanUrl ? [unresized, cleanUrl] : [cleanUrl];

  for (const tryUrl of candidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch(tryUrl, {
          headers: { "User-Agent": "ITPLN-SDGs-AutoSync/1.0" },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) {
          if (res.status === 404) break;
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 300) break;

        const ext = detectImageExtension(buf, parsedUrl.pathname);
        const filename = `${prefix}-${hash}${ext}`;
        if (isPostgresConfigured()) {
          // Serverless filesystem (/tmp) is ephemeral: persist the image in
          // the uploaded_files table so /uploads/news/<file> keeps working
          // after cold starts. Dynamic import avoids a module cycle
          // (db/index -> postgresRepository -> newsAutoSync).
          try {
            const { saveUploadedFilePg } = await import(
              "./db/postgresRepository"
            );
            const mimeByExt: Record<string, string> = {
              ".jpg": "image/jpeg",
              ".jpeg": "image/jpeg",
              ".png": "image/png",
              ".webp": "image/webp",
              ".gif": "image/gif",
            };
            await saveUploadedFilePg(
              "news",
              filename,
              mimeByExt[ext] || "image/jpeg",
              buf
            );
            return `/uploads/news/${filename}`;
          } catch {
            // Fall back to the original remote image rather than a /tmp
            // path that would 404 after the instance is recycled.
            return cleanUrl;
          }
        }
        const outPath = path.join(uploadsDir, filename);
        const tmpPath = `${outPath}.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmpPath, buf);
        fs.renameSync(tmpPath, outPath);
        return `/uploads/news/${filename}`;
      } catch {
        // Retry once on transient network error
      }
    }
  }
  return null;
}

function classifyCategory(
  title: string,
  catNames: string[],
  tagNames: string[]
): string {
  const t = title.toLowerCase();
  const c = catNames.map((x) => x.toLowerCase());
  const g = tagNames.map((x) => x.toLowerCase());

  if (
    c.includes("awards") ||
    /\b(juara|penghargaan|medal|bronze|gold|gelar bergengsi|anugerah|sabet|champion|top \d+)\b/.test(
      t
    )
  ) {
    return "Prestasi & Penghargaan";
  }
  if (
    c.includes("beasiswa") ||
    /\bbeasiswa\b/.test(t) ||
    g.some((x) => x.includes("beasiswa"))
  ) {
    return "Beasiswa & Pendidikan";
  }
  if (
    c.includes("mou") ||
    /\b(gandeng|kerjasama|kerja sama|kolaborasi|mou|pks|ajak itpln)\b/.test(t)
  ) {
    return "Kemitraan & Kolaborasi";
  }
  if (
    /\b(pkm|pengabdian|desa|petani|masyarakat|smk|green school|latih siswa)\b/.test(
      t
    ) ||
    g.some((x) => x.includes("pkm") || x.includes("pengabdian"))
  ) {
    return "Pengabdian Masyarakat";
  }
  if (
    c.includes("seminar") ||
    /\b(seminar|kuliah tamu|kuliah dosen|forum|symposium|icems|cop31|conference|workshop|guest lecture|narasumber|speaker|diskusi|orasi ilmiah|career day|stadium general)\b/.test(
      t
    )
  ) {
    return "Seminar & Forum Ilmiah";
  }
  if (
    c.includes("penelitian dan pengabdian") ||
    /\b(riset|energi|plts|ev|listrik|biomassa|panas bumi|green campus|sampah|styrofoam|drone|perahu|inovasi|doktor)\b/.test(
      t
    )
  ) {
    return "Riset & Energi Bersih";
  }
  if (/\b(wisuda|lulusan|kampus|sertifikasi|dosen|mahasiswa|top \d+)\b/.test(t)) {
    return "Pendidikan & Akademik";
  }
  return "Berita SDGs ITPLN";
}

function extractSdgNumbers(
  title: string,
  tagNames: string[],
  plainText: string
): number[] {
  const nums = new Set<number>();

  // 1. Explicit SDG tags (e.g., "SDGs ke-12", "SDGS 4")
  for (const tag of tagNames) {
    const m = /sdgs?\s*(?:ke[-\s]*)?(\d{1,2})\b/i.exec(tag);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 17) nums.add(n);
    }
  }

  // 2. Explicit SDG sentences in body text
  const sentences = plainText.split(/(?<=[.!?])\s+|\n+/);
  for (const sent of sentences) {
    if (!/\bsdgs?\b|sustainable development goals/i.test(sent)) continue;
    for (const m of sent.matchAll(
      /\b(?:sdgs?\s*(?:ke[-\s]*)?|tujuan\s*(?:ke[-\s]*)?|poin\s*(?:ke[-\s]*)?|goal\s*)(\d{1,2})\b/gi
    )) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 17) nums.add(n);
    }
  }

  // 3. Conservative keyword inference fallback when no numbered SDG tag/sentence exists
  if (nums.size === 0) {
    const hay = `${title} ${plainText}`.toLowerCase();
    if (/\b(kemiskinan|zakat|bantuan sosial)\b/.test(hay)) nums.add(1);
    if (/\b(pangan|petani|pertanian|gizi)\b/.test(hay)) nums.add(2);
    if (/\b(kesehatan|k3|donor darah|sehat)\b/.test(hay)) nums.add(3);
    if (
      /\b(pendidikan|beasiswa|mahasiswa|dosen|siswa|sekolah|kampus|kuliah|sertifikasi|literasi|lulusan)\b/.test(
        hay
      )
    ) {
      nums.add(4);
    }
    if (/\b(gender|perempuan|wanita)\b/.test(hay)) nums.add(5);
    if (/\b(air bersih|sanitasi|danau)\b/.test(hay)) nums.add(6);
    if (
      /\b(energi bersih|energi terbarukan|plts|surya|listrik|ebt|biomassa|ev|kendaraan listrik|green energy|panas bumi|nuklir)\b/.test(
        hay
      )
    ) {
      nums.add(7);
    }
    if (/\b(karier|rekrutmen|ekonomi|umkm|industri|kerja|wirausaha)\b/.test(hay)) {
      nums.add(8);
    }
    if (/\b(inovasi|teknologi|riset|penelitian|iot|ai|infrastruktur)\b/.test(hay)) {
      nums.add(9);
    }
    if (/\b(green campus|ramah lingkungan|kota|berkelanjutan)\b/.test(hay)) {
      nums.add(11);
    }
    if (/\b(sampah|limbah|daur ulang|styrofoam|sirkular)\b/.test(hay)) {
      nums.add(12);
    }
    if (/\b(iklim|emisi|karbon|net zero|nze|dekarbonisasi)\b/.test(hay)) {
      nums.add(13);
    }
    if (/\b(kolaborasi|kerjasama|kerja sama|mou|pks|mitra|kemitraan|internasional)\b/.test(hay)) {
      nums.add(17);
    }
  }

  if (nums.size === 0) nums.add(7);
  return Array.from(nums).sort((a, b) => a - b);
}

function isSdgsPost(post: WpPost): boolean {
  const terms = (post._embedded?.["wp:term"] || []).flat();
  const hasSdgTag = terms.some(
    (t) =>
      t.taxonomy === "post_tag" &&
      (/\bsdgs?\b/i.test(decodeHtml(t.name)) ||
        /sdgs?/i.test(t.slug) ||
        /sustainable\s+development\s+goals/i.test(decodeHtml(t.name)))
  );
  if (hasSdgTag) return true;

  const hasSdgCat = terms.some(
    (t) =>
      t.taxonomy === "category" &&
      (/\bsdgs?\b/i.test(decodeHtml(t.name)) || /sdgs?/i.test(t.slug))
  );
  if (hasSdgCat) return true;

  const titleText = decodeHtml(post.title?.rendered || "");
  const bodyText = stripTags(post.content?.rendered || "");
  if (
    /\bsdgs?\b|sustainable\s+development\s+goals/i.test(titleText) ||
    /\bsdgs?\b|sustainable\s+development\s+goals/i.test(bodyText)
  ) {
    return true;
  }

  return false;
}

async function convertHtmlToMarkdown(
  rawHtml: string,
  title: string,
  slug: string,
  seenImgMap: Map<string, string>
): Promise<string> {
  let html = (rawHtml || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\r\n/g, "\n");

  const imgTokens: string[] = [];
  const registerImg = async (url: string, altText: string): Promise<string> => {
    const key = normalizeImageKey(url);
    let localPath = seenImgMap.get(key);
    if (!localPath) {
      const downloaded = await downloadNewsImage(url, slug);
      if (!downloaded) return "";
      localPath = downloaded;
      seenImgMap.set(key, localPath);
    }
    const cleanAlt = decodeHtml(altText || "").trim();
    const isGenericAlt =
      !cleanAlt || /^(img[-_]|photo|image|screenshot|wa\d+)/i.test(cleanAlt);
    const caption = isGenericAlt ? title : cleanAlt;
    const token = `__IMG_BLOCK_${imgTokens.length}__`;
    imgTokens.push(`\n\n![${caption.replace(/[\[\]]/g, "")}](${localPath})\n\n`);
    return token;
  };

  for (const m of html.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure>/gi)) {
    const inner = m[1];
    const imgs = Array.from(inner.matchAll(/<img\b[^>]*>/gi));
    if (imgs.length === 0) continue;
    const figcap = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i.exec(inner);
    const figAlt = figcap ? stripTags(figcap[1]) : "";
    let replacement = "";
    for (const im of imgs) {
      const altM = /\balt=["']([^"']*)["']/i.exec(im[0]);
      const url = pickBestImageUrl(im[0]);
      if (url && !url.startsWith("data:")) {
        replacement += await registerImg(url, figAlt || (altM ? altM[1] : ""));
      }
    }
    html = html.replace(m[0], () => replacement);
  }

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const altM = /\balt=["']([^"']*)["']/i.exec(m[0]);
    const url = pickBestImageUrl(m[0]);
    if (url && !url.startsWith("data:")) {
      const token = await registerImg(url, altM ? altM[1] : "");
      html = html.replace(m[0], () => token);
    } else {
      html = html.replace(m[0], "");
    }
  }

  html = html.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_: string, lvl: string, inner: string) => {
    const txt = stripTags(inner);
    if (!txt) return "\n\n";
    return `\n\n${Number(lvl) <= 2 ? "##" : "###"} ${txt}\n\n`;
  });

  html = html.replace(/<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_: string, tag: string, inner: string) => {
    const ordered = tag.toLowerCase() === "ol";
    const items = Array.from(inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi))
      .map((m, i) => {
        const txt = stripTags(m[1]);
        return txt ? `${ordered ? `${i + 1}.` : "-"} ${txt}` : "";
      })
      .filter(Boolean);
    return items.length ? `\n\n${items.join("\n")}\n\n` : "\n\n";
  });

  html = html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_: string, inner: string) => {
    const trs = Array.from(inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi));
    if (trs.length === 0) return "\n\n";
    const rows = trs
      .map((tr) =>
        Array.from(tr[1].matchAll(/<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>/gi)).map((c) =>
          stripTags(c[2]).replace(/\|/g, "/")
        )
      )
      .filter((r) => r.length > 0);
    if (rows.length < 2) {
      return "\n\n" + rows.map((r) => r.join(" | ")).join("\n") + "\n\n";
    }
    const cols = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => Array.from({ length: cols }, (_, i) => r[i] || "");
    const header = `| ${pad(rows[0]).join(" | ")} |`;
    const sep = `| ${Array(cols).fill("---").join(" | ")} |`;
    const body = rows.slice(1).map((r) => `| ${pad(r).join(" | ")} |`);
    return `\n\n${[header, sep, ...body].join("\n")}\n\n`;
  });

  html = html.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_: string, inner: string) => {
    const txt = stripTags(inner);
    return txt ? `\n\n> ${txt}\n\n` : "\n\n";
  });

  html = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article)>/gi, "\n\n")
    .replace(/<(p|div|section|article|a|strong|b|em|i|span|u)\b[^>]*>/gi, "")
    .replace(/<\/(a|strong|b|em|i|span|u)>/gi, "");

  html = stripTagsPreserveNewlines(html);

  for (let i = 0; i < imgTokens.length; i++) {
    html = html.replace(`__IMG_BLOCK_${i}__`, () => imgTokens[i]);
  }

  const blocks = html
    .split(/\n{2,}/)
    .map((b) => b.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim())
    .map((b) => (/^!\[/.test(b) ? b : b.replace(/\*{2,3}$/, "").trim()))
    .filter((b) => b && !/^\*{2,}$/.test(b));

  return blocks.join("\n\n");
}

function makeSummary(renderedExcerpt: string, markdownContent: string): string {
  let clean = stripTags(renderedExcerpt || "");
  if (!clean) {
    clean = markdownContent
      .split(/\n{2,}/)
      .filter((b) => !/^!\[|^#/.test(b))
      .join(" ");
  }
  clean = clean.replace(/\s+/g, " ").trim();
  if (clean.length > 260) {
    clean = `${clean.slice(0, 255).replace(/\s+\S*$/, "")}...`;
  }
  return clean;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ITPLN-SDGs-AutoSync/1.0" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (${url})`);
  }
  return (await res.json()) as T;
}

async function resolveSdgTermIds(
  base: string,
  rt: GlobalSyncRuntime,
  force: boolean
): Promise<{ tagIds: number[]; catIds: number[] }> {
  const now = Date.now();
  if (
    !force &&
    rt.cachedWpApiBase === base &&
    rt.cachedTermsAt > 0 &&
    now - rt.cachedTermsAt < TAG_CACHE_TTL_MS &&
    rt.cachedSdgTagIds.length > 0
  ) {
    return { tagIds: rt.cachedSdgTagIds, catIds: rt.cachedSdgCatIds };
  }

  const [tags, cats] = await Promise.all([
    fetchJson<WpTerm[]>(`${base}/tags?search=sdg&per_page=100`).catch(() => []),
    fetchJson<WpTerm[]>(`${base}/categories?search=sdg&per_page=50`).catch(() => []),
  ]);

  const tagIds = tags.map((t) => t.id).filter((id) => Number.isInteger(id));
  const catIds = cats
    .filter((c) => /sdg/i.test(c.name) || /sdg/i.test(c.slug))
    .map((c) => c.id)
    .filter((id) => Number.isInteger(id));

  rt.cachedWpApiBase = base;
  rt.cachedSdgTagIds = tagIds;
  rt.cachedSdgCatIds = catIds.length > 0 ? catIds : [971];
  rt.cachedTermsAt = now;

  return { tagIds: rt.cachedSdgTagIds, catIds: rt.cachedSdgCatIds };
}

async function buildWebsiteArticleFromWp(
  post: WpPost,
  takenSlugs: Set<string>
): Promise<NewsArticleRecord | null> {
  const title = decodeHtml(post.title?.rendered || "").trim();
  if (!title) return null;

  const publishedDate = /^\d{4}-\d{2}-\d{2}/.test(post.date || "")
    ? post.date.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  let slug = (post.slug || title)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  if (!slug || takenSlugs.has(slug)) {
    slug = `${(slug || "news").slice(0, 108)}-${post.id}`;
  }
  takenSlugs.add(slug);

  const terms = (post._embedded?.["wp:term"] || []).flat();
  const tagNames = terms
    .filter((t) => t.taxonomy === "post_tag")
    .map((t) => decodeHtml(t.name).trim())
    .filter(Boolean);
  const catNames = terms
    .filter((t) => t.taxonomy === "category")
    .map((t) => decodeHtml(t.name).trim())
    .filter(Boolean);

  const seenImgMap = new Map<string, string>();
  const featuredUrl = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";
  let primaryImage = "";
  if (featuredUrl) {
    const downloaded = await downloadNewsImage(featuredUrl, slug);
    if (downloaded) {
      primaryImage = downloaded;
      seenImgMap.set(normalizeImageKey(featuredUrl), downloaded);
    }
  }

  const content = await convertHtmlToMarkdown(
    post.content?.rendered || "",
    title,
    slug,
    seenImgMap
  );
  const galleryImages = Array.from(new Set(seenImgMap.values()));
  if (!primaryImage) {
    primaryImage = galleryImages[0] || "/images/gedung-itpln.jpg";
  } else {
    const idx = galleryImages.indexOf(primaryImage);
    if (idx > 0) {
      galleryImages.splice(idx, 1);
      galleryImages.unshift(primaryImage);
    }
  }

  const plainText = stripTags(post.content?.rendered || "");
  const sdgNumbers = extractSdgNumbers(title, tagNames, plainText);
  const category = classifyCategory(title, catNames, tagNames);
  const summary = makeSummary(post.excerpt?.rendered || "", content);
  const mergedTags = Array.from(new Set([...tagNames, "SDGs"]));

  const validated = validateNewsArticlePayload({
    id: `news-wp-${post.id}`,
    slug,
    title,
    category,
    summary: summary || title,
    content: content || summary || title,
    publishedDate,
    author: "Tim SDGs ITPLN",
    image: primaryImage,
    galleryImages,
    tags: mergedTags,
    sourceUrl: "",
    sdgNumbers,
    showOnRankings: false,
  });

  if (!validated.ok) return null;

  const createdRaw = (post.date_gmt || post.date || "").trim();
  const modifiedRaw = (post.modified_gmt || post.modified || "").trim();
  const createdAt = createdRaw
    ? createdRaw.endsWith("Z")
      ? createdRaw
      : `${createdRaw}Z`
    : new Date().toISOString();
  const updatedAt = modifiedRaw
    ? modifiedRaw.endsWith("Z")
      ? modifiedRaw
      : `${modifiedRaw}Z`
    : createdAt;

  return {
    ...validated.data,
    createdAt,
    updatedAt,
  };
}

export async function syncItplnSdgsNewsNow(opts?: {
  force?: boolean;
  triggerSource?: string;
}): Promise<NewsSyncResult> {
  if (isSyncDisabled()) {
    return { ok: true, checkedCount: 0, addedCount: 0, addedTitles: [] };
  }

  const rt = getRuntime();
  if (rt.inFlight) {
    return rt.inFlight;
  }

  const run = async (): Promise<NewsSyncResult> => {
    const base = getWpApiBase();
    const nowIso = new Date().toISOString();
    const ledger = readLedger();
    ledger.lastCheckedAt = nowIso;
    rt.lastCheckMs = Date.now();

    try {
      const { tagIds, catIds } = await resolveSdgTermIds(
        base,
        rt,
        Boolean(opts?.force)
      );

      const requests: Array<Promise<WpPost[]>> = [
        fetchJson<WpPost[]>(
          `${base}/posts?per_page=20&orderby=modified&order=desc&_embed=1`
        ).catch(() => []),
      ];

      if (tagIds.length > 0) {
        for (let i = 0; i < tagIds.length; i += 20) {
          const batch = tagIds.slice(i, i + 20).join(",");
          requests.push(
            fetchJson<WpPost[]>(
              `${base}/posts?tags=${batch}&per_page=20&orderby=date&order=desc&_embed=1`
            ).catch(() => [])
          );
        }
      }
      if (catIds.length > 0) {
        requests.push(
          fetchJson<WpPost[]>(
            `${base}/posts?categories=${catIds.join(",")}&per_page=20&orderby=date&order=desc&_embed=1`
          ).catch(() => [])
        );
      }

      const batches = await Promise.all(requests);
      const uniquePosts = new Map<number, WpPost>();
      for (const list of batches) {
        for (const p of list) {
          if (p && Number.isInteger(p.id)) {
            uniquePosts.set(p.id, p);
          }
        }
      }

      const repo = getCmsRepository();
      const db = await repo.getFullDatabase();
      const existingNews = db.news || [];
      const existingIds = new Set(existingNews.map((n) => n.id));
      const takenSlugs = new Set(
        existingNews.map((n) => (n.slug || "").toLowerCase()).filter(Boolean)
      );
      const suppressedSet = new Set(ledger.suppressedWpIds);

      const candidates = Array.from(uniquePosts.values())
        .filter((post) => isSdgsPost(post))
        .filter((post) => {
          if (suppressedSet.has(post.id)) return false;
          if (existingIds.has(`news-wp-${post.id}`)) return false;
          const postSlug = (post.slug || "").toLowerCase();
          if (postSlug && takenSlugs.has(postSlug)) return false;

          const postTitle = decodeHtml(post.title?.rendered || "");
          const postDate = (post.date || "").slice(0, 10);
          for (const existing of existingNews) {
            const sim = jaccardSimilarity(existing.title, postTitle);
            if (sim >= 0.72 || (existing.publishedDate === postDate && sim >= 0.45)) {
              return false;
            }
          }
          return true;
        })
        .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

      const readyToSave: NewsArticleRecord[] = [];
      for (const post of candidates) {
        const built = await buildWebsiteArticleFromWp(post, takenSlugs);
        if (built) {
          readyToSave.push(built);
          if (opts?.force && suppressedSet.has(post.id)) {
            ledger.suppressedWpIds = ledger.suppressedWpIds.filter(
              (id) => id !== post.id
            );
          }
        }
      }

      if (readyToSave.length > 0) {
        await repo.upsertSyncedNewsArticles(
          readyToSave,
          opts?.triggerSource || "auto-sync"
        );
        ledger.lastSyncedAt = nowIso;
        ledger.lastAddedCount = readyToSave.length;
        ledger.lastAddedTitles = readyToSave.map((a) => a.title).slice(0, 10);
        ledger.totalAutoSynced += readyToSave.length;
      }

      ledger.lastError = null;
      writeLedger(ledger);

      return {
        ok: true,
        checkedCount: uniquePosts.size,
        addedCount: readyToSave.length,
        addedTitles: readyToSave.map((a) => a.title),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      ledger.lastError = msg;
      writeLedger(ledger);
      return {
        ok: false,
        checkedCount: 0,
        addedCount: 0,
        addedTitles: [],
        error: msg,
      };
    } finally {
      rt.inFlight = null;
    }
  };

  rt.inFlight = run();
  return rt.inFlight;
}

export function triggerBackgroundSyncIfStale(): void {
  if (isSyncDisabled()) return;
  const rt = getRuntime();
  if (rt.inFlight) return;
  const elapsed = Date.now() - rt.lastCheckMs;
  if (rt.lastCheckMs === 0 || elapsed >= STALE_TRIGGER_MS) {
    void syncItplnSdgsNewsNow({ triggerSource: "auto-sync" });
  }
}

export function ensureNewsAutoSyncStarted(): void {
  if (isSyncDisabled()) return;
  const rt = getRuntime();
  if (rt.started) {
    triggerBackgroundSyncIfStale();
    return;
  }
  rt.started = true;

  const intervalMs = getSyncIntervalMs();
  const initialDelay = Math.min(1_500, intervalMs);
  const bootTimer = setTimeout(() => {
    void syncItplnSdgsNewsNow({ triggerSource: "auto-sync" });
  }, initialDelay);
  bootTimer.unref?.();

  rt.timer = setInterval(() => {
    void syncItplnSdgsNewsNow({ triggerSource: "auto-sync" });
  }, intervalMs);
  rt.timer.unref?.();
}

export function getNewsAutoSyncStatus(): NewsAutoSyncStatus {
  const rt = getRuntime();
  const ledger = readLedger();
  return {
    enabled: !isSyncDisabled(),
    syncing: Boolean(rt.inFlight),
    intervalMs: getSyncIntervalMs(),
    sourceUrl: "https://itpln.ac.id/news.html/",
    lastCheckedAt: ledger.lastCheckedAt,
    lastSyncedAt: ledger.lastSyncedAt,
    lastError: ledger.lastError,
    lastAddedCount: ledger.lastAddedCount,
    lastAddedTitles: ledger.lastAddedTitles,
    totalAutoSynced: ledger.totalAutoSynced,
  };
}
