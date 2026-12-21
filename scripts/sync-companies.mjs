#!/usr/bin/env node
/**
 * Onaylı firmaları Convex'ten çekip `src/data/companies.json` dosyasına yazar.
 *
 * Kurulumda oluşturulan örnek/seed firmalar rehbere yazılmaz; rehber yalnızca
 * gerçek, editör onaylı firmaları gösterir.
 *
 * Kullanım:
 *   node scripts/sync-companies.mjs            # hata olursa mevcut dosyayı korur
 *   node scripts/sync-companies.mjs --strict   # hata olursa süreci durdurur
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const outFile = join(root, 'src', 'data', 'companies.json');
const strict = process.argv.includes('--strict');

const KIND_LABELS = {
  oem: 'OEM / Üretici',
  dealer: 'Bayi',
  service: 'Servis',
  supplier: 'Tedarikçi',
};

function resolveConvexUrl() {
  if (process.env.VITE_CONVEX_URL) return process.env.VITE_CONVEX_URL;
  const envFile = join(root, 'app', '.env.local');
  if (existsSync(envFile)) {
    const match = readFileSync(envFile, 'utf8').match(/^VITE_CONVEX_URL=(.+)$/m);
    if (match) return match[1].trim();
  }
  return null;
}

/** Örnek/seed firma mı? Rehberde gösterilmez. */
function isSeedCompany(item) {
  const key = String(item.key || '');
  const name = String(item.name || '');
  return key.startsWith('seed-') || /^örnek\s/i.test(name);
}

function safeUrl(value) {
  if (!value) return null;
  const text = String(value).trim();
  if (!text) return null;
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function toView(item) {
  return {
    id: item._id,
    name: item.name,
    sector: item.sector,
    kind: item.kind,
    kindLabel: KIND_LABELS[item.kind] ?? item.kind,
    city: item.city ?? null,
    country: item.country ?? 'Türkiye',
    description: item.description ?? null,
    website: safeUrl(item.website),
    phone: item.phone ?? null,
    verified: Boolean(item.verified),
    createdAt: new Date(item.createdAt).toISOString(),
  };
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
    console.warn('[companies] Convex adresi bulunamadı (VITE_CONVEX_URL). Mevcut dosya korunuyor.');
    if (strict) process.exit(1);
    return;
  }

  try {
    const rows = await queryConvex(url, 'companies:list', { limit: 100 });
    const companies = (Array.isArray(rows) ? rows : [])
      .filter((item) => !isSeedCompany(item))
      .map(toView);
    const payload = {
      generatedAt: new Date().toISOString(),
      total: companies.length,
      companies,
    };
    writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`[companies] ${companies.length} firma yazıldı -> src/data/companies.json`);
  } catch (error) {
    console.warn(`[companies] Senkron başarısız: ${error.message}`);
    if (existsSync(outFile)) {
      console.warn('[companies] Önceki liste korunuyor.');
    }
    if (strict) process.exit(1);
  }
}

await main();
