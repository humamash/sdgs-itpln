import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { APIRoute } from "astro";

export const prerender = false;

const ALLOWED_FOLDERS = new Set(["hero", "news", "logos", "general"]);
const SAFE_FILENAME_RE = /^[a-z0-9][a-z0-9._-]{0,120}\.(jpg|jpeg|png|webp|gif|ico)$/;

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
};

export const GET: APIRoute = async ({ params, request }) => {
  const folder = (params.folder || "").trim().toLowerCase();
  const filename = (params.filename || "").trim().toLowerCase();

  if (!ALLOWED_FOLDERS.has(folder) || !SAFE_FILENAME_RE.test(filename)) {
    return new Response("Not found", { status: 404 });
  }

  const candidateDirs = process.env.VERCEL
    ? [
        path.join(os.tmpdir(), "sdgs-itpln", "uploads", folder),
        path.resolve(process.cwd(), "data", "uploads", folder),
      ]
    : [path.resolve(process.cwd(), "data", "uploads", folder)];

  let filePath: string | null = null;
  for (const folderDir of candidateDirs) {
    const resolved = path.resolve(folderDir, filename);
    if (resolved.startsWith(folderDir + path.sep) && fs.existsSync(resolved)) {
      filePath = resolved;
      break;
    }
  }

  if (!filePath) {
    return new Response("Not found", { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "no-cache",
      },
    });
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
  const buffer = fs.readFileSync(filePath);

  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-cache",
    },
  });
};
