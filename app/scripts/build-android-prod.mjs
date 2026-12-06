#!/usr/bin/env node
/**
 * Android paketini her zaman üretim Convex dağıtımına bağlar.
 *
 * `.env.local` içindeki VITE_CONVEX_URL geliştirme adresini build sırasında
 * process.env ile gölgeler: Vite, çalışma anında tanımlı ortam değişkenlerini
 * .env dosyalarından üstün tutar. Böylece geliştirme adresi pakete sızmaz.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROD_CONVEX_URL = "https://good-ptarmigan-779.convex.cloud";
const PROD_CONVEX_SITE_URL = "https://good-ptarmigan-779.convex.site";

const env = {
  ...process.env,
  VITE_CONVEX_URL: PROD_CONVEX_URL,
  VITE_CONVEX_SITE_URL: PROD_CONVEX_SITE_URL,
};

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    console.error(
      `\n[android:build] "${command} ${args.join(" ")}" başarısız (çıkış ${result.status ?? "?"}).`,
    );
    process.exit(result.status ?? 1);
  }
}

function collectJsFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...collectJsFiles(full));
    else if (entry.endsWith(".js")) files.push(full);
  }
  return files;
}

console.log(`[android:build] Üretim Convex: ${PROD_CONVEX_URL}`);
run("npm", ["run", "build"]);
run("npx", ["cap", "sync", "android"]);

const distDir = path.join(ROOT, "dist");
const prodFound = collectJsFiles(distDir).some((file) =>
  readFileSync(file, "utf8").includes(PROD_CONVEX_URL),
);
if (!prodFound) {
  console.error(
    "[android:build] HATA: Derlenen pakette üretim Convex adresi bulunamadı; .env.local build'i ezmiş olabilir.",
  );
  process.exit(1);
}
console.log(
  "[android:build] Tamam: web paketi ve Android varlıkları üretim Convex adresine bağlı.",
);
