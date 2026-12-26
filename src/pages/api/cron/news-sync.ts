import type { APIRoute } from "astro";
import {
  getNewsAutoSyncStatus,
  syncItplnSdgsNewsNow,
} from "../../../../server/newsAutoSync";
import { jsonResponse } from "../../../../server/validation";

export const prerender = false;

// Daily Vercel Cron backstop for ITPLN SDGs news auto-sync (see vercel.json).
// The opportunistic triggers (public page requests, /api/stream interval)
// keep news near-real-time while the site has visitors; this guarantees a
// sync at least once a day even with zero traffic. Only SDG-related posts
// are imported (isSdgsPost filter in newsAutoSync, unchanged).
//
// Set CRON_SECRET in Vercel env to require the Authorization header Vercel
// Cron sends automatically. Without it, only requests whose user-agent
// identifies as Vercel Cron are accepted.
export const GET: APIRoute = async ({ request }) => {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    if (request.headers.get("authorization") !== `Bearer ${secret}`) {
      return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
    }
  } else if (
    !(request.headers.get("user-agent") || "").includes("vercel-cron")
  ) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  const result = await syncItplnSdgsNewsNow({
    force: true,
    triggerSource: "vercel-cron",
  });

  return jsonResponse(
    {
      ok: result.ok,
      result,
      status: getNewsAutoSyncStatus(),
    },
    result.ok ? 200 : 502
  );
};
