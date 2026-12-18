import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../server/db";

export const prerender = false;

export const GET: APIRoute = async () => {
  const state = await getCmsRepository().getPublicState();
  return new Response(JSON.stringify({ ok: true, data: state }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
};
