import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { buildPulse, newsDate } from '../src/lib/pulse.mjs';

const readJson = async (path) =>
  JSON.parse(await fs.readFile(new URL(path, import.meta.url), 'utf8'));

test('buildPulse son 30 günü süzer, etiket/sektör/kaynak sayar', () => {
  const items = [
    { slug: 'a', sector: 'madencilik', source_name: 'A', tags: ['x', 'y'], site_published_at: '2026-12-20T00:00:00Z' },
    { slug: 'b', sector: 'madencilik', source_name: 'A', tags: ['x'], site_published_at: '2026-12-01T00:00:00Z' },
    { slug: 'c', sector: 'tarim', source_name: 'B', tags: ['z'], site_published_at: '2026-10-01T00:00:00Z' },
  ];
  const pulse = buildPulse(items);
  assert.deepEqual(pulse.recent.map((item) => item.slug), ['a', 'b']);
  assert.equal(pulse.tagCounts.get('x'), 2);
  assert.equal(pulse.topTags[0][0], 'x');
  assert.equal(pulse.topSectors[0][0], 'madencilik');
  assert.equal(pulse.topSources[0][0], 'A');
  assert.equal(pulse.maxSector, 2);
  assert.equal(pulse.tagHighlights[0].items.length, 2);
  assert.ok(pulse.cutoff <= newsDate(items[1]));
});

test('buildPulse boş listede çökmez', () => {
  const pulse = buildPulse([], { now: Date.parse('2026-12-21T00:00:00Z') });
  assert.deepEqual(pulse.recent, []);
  assert.deepEqual(pulse.topTags, []);
  assert.equal(pulse.featured.length, 0);
  assert.equal(pulse.maxSector, 1);
});

test('yayındaki haber verisi tutarlı', async () => {
  const news = await readJson('../src/data/published-news.json');
  assert.ok(Array.isArray(news) && news.length > 0, 'haber listesi boş olmamalı');
  const slugs = new Set();
  const sectors = new Set([
    'is-makinalari', 'madencilik', 'liman', 'tarim',
    'arac-ustu-ekipman', 'havaalani-gse', 'marine-yatcilik', 'elektrifikasyon',
  ]);
  for (const item of news) {
    assert.ok(typeof item.slug === 'string' && item.slug.length > 0, 'slug eksik');
    assert.ok(!slugs.has(item.slug), `tekrar eden slug: ${item.slug}`);
    slugs.add(item.slug);
    assert.ok(sectors.has(item.sector), `bilinmeyen sektör: ${item.sector}`);
    assert.ok(typeof item.title === 'string' && item.title.trim().length > 0, 'başlık eksik');
    assert.ok(typeof item.dek === 'string' && item.dek.trim().length > 0, 'dek eksik');
    assert.ok(Number.isFinite(Date.parse(item.site_published_at || '')), `tarih geçersiz: ${item.slug}`);
    assert.ok(Array.isArray(item.tags || []), `etiketler dizi değil: ${item.slug}`);
  }
});

test('ilan sektörleri ve firma verisi tutarlı', async () => {
  const sectors = await readJson('../src/data/listing-sectors.json');
  const slugs = sectors.map((sector) => sector.slug);
  assert.equal(new Set(slugs).size, slugs.length, 'ilan sektör slug tekrarı');
  for (const sector of sectors) {
    assert.ok(sector.slug && sector.label, 'sektör alanı eksik');
  }
  const companies = await readJson('../src/data/companies.json');
  assert.equal(companies.total, companies.companies.length);
  for (const company of companies.companies) {
    assert.ok(!/^örnek\s/i.test(company.name), `örnek firma rehbere girmemeli: ${company.name}`);
    assert.ok(company.id && company.name && company.kind, 'firma alanı eksik');
  }
});
