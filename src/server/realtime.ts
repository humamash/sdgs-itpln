import { EventEmitter } from "node:events";
import type { CmsUpdateEvent } from "./db/types";

const GLOBAL_BUS_KEY = "__itplnSdgsRealtimeBus";

function getBus(): EventEmitter {
  const g = globalThis as Record<string, unknown>;
  if (!(g[GLOBAL_BUS_KEY] instanceof EventEmitter)) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(200);
    g[GLOBAL_BUS_KEY] = emitter;
  }
  return g[GLOBAL_BUS_KEY] as EventEmitter;
}

export function publishCmsUpdate(event: CmsUpdateEvent): void {
  getBus().emit("cms:update", event);
}

export function subscribeCmsUpdates(
  listener: (event: CmsUpdateEvent) => void
): () => void {
  const bus = getBus();
  bus.on("cms:update", listener);
  return () => {
    bus.off("cms:update", listener);
  };
}
