import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { APIRoute } from "astro";

export const prerender = false;

interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

const CONTACT_FILE = path.resolve(process.cwd(), "data", "contact-messages.json");

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 160) : "";
    const subject =
      typeof body.subject === "string" ? body.subject.trim().slice(0, 180) : "Pertanyaan Umum SDGs ITPLN";
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";

    if (name.length < 2) {
      return json({ ok: false, error: "Nama lengkap wajib diisi minimal 2 karakter." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: "Format alamat email tidak valid." }, 400);
    }
    if (message.length < 8) {
      return json({ ok: false, error: "Pesan wajib diisi minimal 8 karakter." }, 400);
    }

    const record: ContactMessageRecord = {
      id: `msg-${randomUUID().slice(0, 8)}`,
      name,
      email,
      subject: subject || "Pertanyaan Umum SDGs ITPLN",
      message,
      createdAt: new Date().toISOString(),
    };

    fs.mkdirSync(path.dirname(CONTACT_FILE), { recursive: true });
    let existing: ContactMessageRecord[] = [];
    if (fs.existsSync(CONTACT_FILE)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(CONTACT_FILE, "utf8"));
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
    }
    existing.unshift(record);
    fs.writeFileSync(CONTACT_FILE, JSON.stringify(existing.slice(0, 500), null, 2), "utf8");

    return json({ ok: true, id: record.id }, 201);
  } catch {
    return json({ ok: false, error: "Permintaan tidak valid. Periksa kembali isian formulir." }, 400);
  }
};
