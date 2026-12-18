import type { APIRoute } from "astro";
import {
  createSessionToken,
  setAdminSessionCookie,
} from "../../../server/auth";
import { getCmsRepository } from "../../../server/db";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, url }) => {
  try {
    const body = (await request.json()) as {
      username?: unknown;
      password?: unknown;
    };

    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Username dan password wajib diisi.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }
      );
    }

    const user = await getCmsRepository().authenticateAdmin(username, password);
    if (!user) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Username atau password tidak sesuai.",
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }
      );
    }

    const token = createSessionToken(user);
    setAdminSessionCookie(cookies, token, url.protocol === "https:");

    return new Response(
      JSON.stringify({
        ok: true,
        user: {
          username: user.username,
          displayName: user.displayName,
        },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        error: "Permintaan login tidak valid.",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
};
