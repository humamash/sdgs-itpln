import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import vercel from "@astrojs/vercel/serverless";

function collectFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(`./${path.relative(process.cwd(), full).replace(/\\/g, "/")}`);
    }
  }
  return results;
}

const reportPageFiles = collectFilesRecursive(
  path.resolve(process.cwd(), "data", "private-reports", "pages")
);

// https://astro.build/config
export default defineConfig({
  output: "server",
  adapter: vercel({
    includeFiles: reportPageFiles,
  }),
  integrations: [
    tailwind({
      configFile: "./tailwind.config.mjs",
      applyBaseStyles: false,
    }),
  ],
});


