import { defineMiddleware } from "astro:middleware";
import { getAdminSession } from "./server/auth";
import { triggerBackgroundSyncIfStale } from "./server/newsAutoSync";

function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const session = getAdminSession(context.cookies);
  context.locals.adminSession = session;

  // Strictly block public direct download access to annual report PDF files
  if (
    pathname.startsWith("/documents/reports") ||
    /^\/documents\/.*report.*\.pdf$/i.test(pathname)
  ) {
    return withNoStore(
      new Response(
        JSON.stringify({
          ok: false,
          error:
            "Akses unduh publik untuk berkas laporan SDGs dinonaktifkan. Silakan baca laporan melalui halaman /reports.",
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }
      )
    );
  }

  if (pathname === "/admin/login") {
    if (session) {
      return withNoStore(context.redirect("/admin", 302));
    }
    return withNoStore(await next());
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) {
      return withNoStore(context.redirect("/admin/login", 302));
    }
    return withNoStore(await next());
  }

  if (pathname.startsWith("/api/admin/")) {
    if (!session) {
      return withNoStore(
        new Response(
          JSON.stringify({
            ok: false,
            error: "Sesi admin tidak valid atau sudah berakhir. Silakan login kembali.",
          }),
          {
            status: 401,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
            },
          }
        )
      );
    }
  }

  if (pathname.startsWith("/api/") && pathname !== "/api/stream") {
    return withNoStore(await next());
  }

  // Opportunistic news auto-sync: fire-and-forget on public page requests
  // (stale check + in-flight dedupe inside; CDN cache HITs bypass the
  // function entirely, which is fine). The /api/stream connection public
  // pages open also starts the 60s interval, and a daily Vercel Cron hits
  // /api/cron/news-sync as a guaranteed backstop.
  if (
    context.request.method === "GET" &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/uploads/")
  ) {
    triggerBackgroundSyncIfStale();
  }

  const response = await next();

  // Anonymous public pages are identical for every visitor (language is
  // applied client-side), so let Vercel's CDN serve them briefly instead of
  // re-rendering + re-querying Postgres on every navigation. Admin-session
  // requests skip the shared cache because the navbar reflects auth state.
  if (
    context.request.method === "GET" &&
    !session &&
    response.status === 200 &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/uploads/")
  ) {
    const headers = new Headers(response.headers);
    headers.set(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    );
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
});
