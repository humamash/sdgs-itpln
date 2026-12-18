import type { APIRoute } from "astro";
import {
  getNewsAutoSyncStatus,
  syncItplnSdgsNewsNow,
} from "../../../server/newsAutoSync";
import { jsonResponse, requireAdminSession } from "../../../server/validation";

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  return jsonResponse({
    ok: true,
    status: getNewsAutoSyncStatus(),
  });
};

export const POST: APIRoute = async ({ cookies }) => {
  const sessionOrRes = requireAdminSession(cookies);
  if (sessionOrRes instanceof Response) return sessionOrRes;

  const session = sessionOrRes;
  const result = await syncItplnSdgsNewsNow({
    force: true,
    triggerSource: session.username,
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
