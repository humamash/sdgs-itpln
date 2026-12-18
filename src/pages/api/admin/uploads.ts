import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { APIRoute } from "astro";
import { isPostgresConfigured } from "../../../server/db/postgres";
import {
  deleteUploadedFilePg,
  listUploadedFilesPg,
  saveUploadedFilePg,
} from "../../../server/db/postgresRepository";
import { jsonResponse, requireAdminSession } from "../../../server/validation";

export const prerender = false;

const ALLOWED_FOLDERS = new Set(["hero", "news", "logos", "general"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const SAFE_FILENAME_RE = /^[a-z0-9][a-z0-9._-]{0,120}\.(jpg|jpeg|png|webp|gif|ico)$/;

function getUploadsRoot(): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "sdgs-itpln", "uploads");
  }
  return path.resolve(process.cwd(), "data", "uploads");
}

function resolveFolder(raw: string | null | undefined): string {
  const clean = (raw || "general").trim().toLowerCase();
  return ALLOWED_FOLDERS.has(clean) ? clean : "general";
}

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }
  // GIF: GIF87a or GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return { ext: "gif", mime: "image/gif" };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  // ICO: 00 00 01 00
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) {
    return { ext: "ico", mime: "image/x-icon" };
  }
  return null;
}

function sanitizeBaseName(originalName: string): string {
  const withoutExt = originalName.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "image";
}

export const GET: APIRoute = async ({ url, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const folder = resolveFolder(url.searchParams.get("folder"));
  if (isPostgresConfigured()) {
    try {
      const files = await listUploadedFilesPg(folder);
      return jsonResponse({ ok: true, folder, files });
    } catch {
      return jsonResponse({ ok: true, folder, files: [] });
    }
  }
  const folderDir = path.join(getUploadsRoot(), folder);

  if (!fs.existsSync(folderDir)) {
    return jsonResponse({ ok: true, folder, files: [] });
  }

  try {
    const entries = fs
      .readdirSync(folderDir)
      .filter((name) => SAFE_FILENAME_RE.test(name))
      .map((filename) => {
        const full = path.join(folderDir, filename);
        const stat = fs.statSync(full);
        return {
          filename,
          url: `/uploads/${folder}/${filename}`,
          size: stat.size,
          uploadedAt: stat.mtime.toISOString(),
          mtimeMs: stat.mtimeMs,
        };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs)
      .map(({ mtimeMs: _m, ...item }) => item);

    return jsonResponse({ ok: true, folder, files: entries });
  } catch {
    return jsonResponse({ ok: true, folder, files: [] });
  }
};

export const POST: APIRoute = async ({ request, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  try {
    const formData = await request.formData();
    const folder = resolveFolder(String(formData.get("folder") || "general"));
    const fileEntry = formData.get("file");

    if (!fileEntry || typeof fileEntry === "string") {
      return jsonResponse(
        { ok: false, error: "File gambar wajib dipilih terlebih dahulu." },
        400
      );
    }

    const file = fileEntry as File;
    if (file.size <= 0) {
      return jsonResponse({ ok: false, error: "File gambar kosong." }, 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse(
        { ok: false, error: "Ukuran gambar maksimal 10 MB." },
        413
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const detected = detectImageType(buffer);
    if (!detected) {
      return jsonResponse(
        {
          ok: false,
          error:
            "Format file tidak didukung. Gunakan gambar JPG, PNG, WebP, GIF, atau ICO.",
        },
        400
      );
    }

    const outBuffer = buffer;
    const outExt = detected.ext;
    const outMime = detected.mime;

    const base = sanitizeBaseName(file.name || "gambar");
    const stamp = Date.now();
    const suffix = randomBytes(3).toString("hex");
    const filename = `${base}-${stamp}-${suffix}.${outExt}`;

    if (isPostgresConfigured()) {
      await saveUploadedFilePg(folder, filename, outMime, outBuffer);
      return jsonResponse(
        {
          ok: true,
          folder,
          filename,
          url: `/uploads/${folder}/${filename}`,
          mime: outMime,
          size: outBuffer.length,
        },
        201
      );
    }

    const folderDir = path.join(getUploadsRoot(), folder);
    fs.mkdirSync(folderDir, { recursive: true });
    const targetPath = path.resolve(folderDir, filename);

    if (!targetPath.startsWith(folderDir + path.sep)) {
      return jsonResponse({ ok: false, error: "Nama berkas tidak valid." }, 400);
    }

    const tmpPath = `${targetPath}.tmp`;
    fs.writeFileSync(tmpPath, outBuffer);
    fs.renameSync(tmpPath, targetPath);

    return jsonResponse(
      {
        ok: true,
        folder,
        filename,
        url: `/uploads/${folder}/${filename}`,
        mime: outMime,
        size: outBuffer.length,
      },
      201
    );
  } catch {
    return jsonResponse(
      { ok: false, error: "Gagal mengunggah gambar ke server." },
      400
    );
  }
};

export const DELETE: APIRoute = async ({ url, cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const folder = resolveFolder(url.searchParams.get("folder"));
  const filename = (url.searchParams.get("filename") || "").trim().toLowerCase();

  if (!filename || !SAFE_FILENAME_RE.test(filename)) {
    return jsonResponse({ ok: false, error: "Nama berkas tidak valid." }, 400);
  }

  if (isPostgresConfigured()) {
    try {
      const deleted = await deleteUploadedFilePg(folder, filename);
      if (!deleted) {
        return jsonResponse({ ok: false, error: "Berkas tidak ditemukan." }, 404);
      }
      return jsonResponse({ ok: true, deleted: filename });
    } catch {
      return jsonResponse({ ok: false, error: "Gagal menghapus berkas." }, 500);
    }
  }

  const folderDir = path.resolve(getUploadsRoot(), folder);
  const targetPath = path.resolve(folderDir, filename);

  if (!targetPath.startsWith(folderDir + path.sep) || !fs.existsSync(targetPath)) {
    return jsonResponse({ ok: false, error: "Berkas tidak ditemukan." }, 404);
  }

  try {
    fs.unlinkSync(targetPath);
    return jsonResponse({ ok: true, deleted: filename });
  } catch {
    return jsonResponse({ ok: false, error: "Gagal menghapus berkas." }, 500);
  }
};
