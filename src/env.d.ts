/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    adminSession: import("./server/auth").AdminSessionPayload | null;
  }
}
