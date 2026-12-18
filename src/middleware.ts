import { defineMiddleware } from "astro:middleware";
import { getAdminSession } from "./server/auth";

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

  return next();
});
