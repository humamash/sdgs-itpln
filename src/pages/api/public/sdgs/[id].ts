import type { APIRoute } from "astro";
import { getCmsRepository } from "../../../../server/db";

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const goalNumber = Number(params.id);
  if (!Number.isInteger(goalNumber) || goalNumber < 1 || goalNumber > 17) {
    return new Response(
      JSON.stringify({ ok: false, error: "Nomor SDG harus antara 1 sampai 17." }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const state = await getCmsRepository().getPublicState();
  const goal = state.sdgGoals.find((g) => g.number === goalNumber);
  if (!goal) {
    return new Response(
      JSON.stringify({ ok: false, error: "Data SDG tidak ditemukan." }),
      {
        status: 404,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return new Response(
    JSON.stringify({
      ok: true,
      version: state.version,
      siteSettings: state.siteSettings,
      reports: state.reports,
      goal,
      news: state.news.filter((n) => n.sdgNumbers.includes(goalNumber)),
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
};
