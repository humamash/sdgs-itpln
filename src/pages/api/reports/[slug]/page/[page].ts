import fs from "node:fs";
import path from "node:path";
import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../../../server/db";

export const prerender = false;

const PAGES_ROOT = path.resolve(process.cwd(), "data", "private-reports", "pages");

export const GET: APIRoute = async ({ params, request }) => {
  // Require the internal canvas reader header so direct URL visits or <a download> cannot save raw files
  const readerHeader = request.headers.get("x-itpln-reader");
  if (readerHeader !== "1") {
    return new Response(
      JSON.stringify({
        ok: false,
        error: "Halaman laporan hanya dapat dibaca melalui pembaca terproteksi di website ini.",
      }),
      {
        status: 403,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const slug = (params.slug || "").trim().toLowerCase();
  const pageNum = Number(params.page);
  if (!slug || !Number.isInteger(pageNum) || pageNum < 1 || pageNum > 500) {
    return new Response("Not found", { status: 404 });
  }

  const state = await getCmsRepository().getPublicState();
  const report = state.reports.find((r) => r.slug.toLowerCase() === slug);
  if (!report) {
    return new Response("Not found", { status: 404 });
  }

  const yearDir = String(report.year).replace(/[^0-9]/g, "");
  const padded = String(pageNum).padStart(3, "0");
  const filePath = path.join(PAGES_ROOT, yearDir, `page-${padded}.jpg`);

  if (!filePath.startsWith(PAGES_ROOT) || !fs.existsSync(filePath)) {
    return new Response("Page not found", { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, noarchive",
      "Cache-Control": "private, max-age=3600",
    },
  });
};
