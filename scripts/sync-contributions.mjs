#!/usr/bin/env node
/**
 * Onaylanmış okur katkılarını Convex'ten çekip `src/data/contributions.json`
 * dosyasına yazar. Site statik üretildiği için (GitHub Pages) onaylı katkılar
 * derleme anında `/katkilar/` sayfasına gömülür.
 *
 * Kullanım:
 *   node scripts/sync-contributions.mjs            # hata olursa mevcut dosyayı korur
 *   node scripts/sync-contributions.mjs --strict   # hata olursa süreci durdurur
 *
 * Convex adresi `VITE_CONVEX_URL` ortam değişkeninden ya da `app/.env.local`
 * dosyasından okunur.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const outFile = join(root, 'src', 'data', 'contributions.json');
const strict = process.argv.includes('--strict');

function resolveConvexUrl() {
  if (process.env.VITE_CONVEX_URL) return process.env.VITE_CONVEX_URL;
  const envFile = join(root, 'app', '.env.local');
  if (existsSync(envFile)) {
    const match = readFileSync(envFile, 'utf8').match(/^VITE_CONVEX_URL=(.+)$/m);
    if (match) return match[1].trim();
  }
  return null;
}

async function queryConvex(url, path, args = {}) {
  const res = await fetch(`${url}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, args, format: 'json' }),
  });
  const json = await res.json();
  if (json.status !== 'success') {
    throw new Error(`${path}: ${json.errorMessage ?? 'bilinmeyen hata'}`);
  }
  return json.value;
}

async function main() {
  const url = resolveConvexUrl();
  if (!url) {
    console.warn('[katkilar] Convex adresi bulunamadı (VITE_CONVEX_URL). Mevcut dosya korunuyor.');
    if (strict) process.exit(1);
    return;
  }

  try {
    const rows = await queryConvex(url, 'contributions:listApproved', { limit: 100 });
    const contributions = (Array.isArray(rows) ? rows : []).map((item) => ({
      kind: item.kind,
      title: item.title,
      url: item.url,
      sector: item.sector ?? null,
      note: item.note ?? null,
      contributor: item.contributor ?? 'Okur',
      approvedAt: new Date(item.approvedAt).toISOString(),
    }));
    const payload = {
      generatedAt: new Date().toISOString(),
      contributions,
    };
    writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`[katkilar] ${contributions.length} katkı yazıldı -> src/data/contributions.json`);
  } catch (error) {
    console.warn(`[katkilar] Senkron başarısız: ${error.message}`);
    if (existsSync(outFile)) {
      console.warn('[katkilar] Önceki liste korunuyor.');
    }
    if (strict) process.exit(1);
  }
}

await main();
