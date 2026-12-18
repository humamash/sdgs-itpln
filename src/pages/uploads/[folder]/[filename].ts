import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { APIRoute } from "astro";
import { isPostgresConfigured } from "../../../server/db/postgres";
import { getUploadedFilePg } from "../../../server/db/postgresRepository";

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

  if (isPostgresConfigured()) {
    try {
      const stored = await getUploadedFilePg(folder, filename);
      if (stored) {
        const etag = `"${stored.sizeBytes}-${Math.floor(stored.createdAt.getTime())}"`;
        if (request.headers.get("if-none-match") === etag) {
          return new Response(null, {
            status: 304,
            headers: {
              ETag: etag,
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        }
        return new Response(new Uint8Array(stored.content), {
          status: 200,
          headers: {
            "Content-Type": stored.mimeType,
            ETag: etag,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch {
      // Fallback to disk check if Postgres lookup fails.
    }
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
