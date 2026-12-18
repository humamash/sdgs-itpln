import type { APIRoute } from "astro";
import { getCmsRepository } from "../../server/db";
import { ensureNewsAutoSyncStarted } from "../../server/newsAutoSync";
import { subscribeCmsUpdates } from "../../server/realtime";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  ensureNewsAutoSyncStarted();
  const repo = getCmsRepository();
  const state = await repo.getPublicState();
  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (eventName: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(
              `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`
            )
          );
        } catch {
          cleanup?.();
        }
      };

      sendEvent("connected", {
        version: state.version,
        updatedAt: state.updatedAt,
      });

      const unsubscribe = subscribeCmsUpdates((payload) => {
        sendEvent("cms-update", payload);
      });

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: keepalive ${Date.now()}\n\n`));
        } catch {
          cleanup?.();
        }
      }, 20000);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };

      request.signal.addEventListener("abort", () => {
        cleanup?.();
        try {
          controller.close();
        } catch {
          // Stream already closed by runtime.
        }
      });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
};
