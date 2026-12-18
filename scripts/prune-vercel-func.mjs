import fs from "node:fs";
import path from "node:path";

const funcRoot = path.resolve(
  process.cwd(),
  ".vercel",
  "output",
  "functions",
  "_render.func"
);

if (!fs.existsSync(funcRoot)) {
  console.log("[prune-vercel-func] No _render.func directory found, skipping.");
  process.exit(0);
}

const removeTargets = [
  "dist",
  "public",
  ".git",
  ".next",
  ".env",
  path.join(".vercel", "output", "static"),
  path.join("data", "uploads"),
  path.join("data", "sdgs-cms.json"),
  path.join("data", "itpln-news-sync-state.json"),
];

for (const rel of removeTargets) {
  const full = path.join(funcRoot, rel);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true });
    console.log(`[prune-vercel-func] Removed ${rel}`);
  }
}

const reportsDir = path.join(funcRoot, "data", "private-reports");
if (fs.existsSync(reportsDir)) {
  for (const entry of fs.readdirSync(reportsDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      fs.rmSync(path.join(reportsDir, entry.name), { force: true });
      console.log(`[prune-vercel-func] Removed data/private-reports/${entry.name}`);
    }
  }
}

function getDirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += getDirSize(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

const sizeMB = (getDirSize(funcRoot) / (1024 * 1024)).toFixed(2);
console.log(`[prune-vercel-func] Final _render.func size: ${sizeMB} MB`);
