/**
 * Sektör Nabzı ve sektör sayfaları için haber arşivi özeti.
 *
 * Saf hesaplama; Node testlerinde doğrudan kullanılabilir.
 */
export const DAY_MS = 24 * 60 * 60 * 1000;

export function newsDate(item) {
  return Date.parse(item?.site_published_at || item?.source_published_at || '');
}

export function buildPulse(items, options = {}) {
  const days = options.days ?? 30;
  const sorted = [...(items || [])].sort((a, b) => newsDate(b) - newsDate(a));
  const newest = sorted.length > 0 ? newsDate(sorted[0]) : NaN;
  const latest = Number.isFinite(newest) ? newest : (options.now ?? Date.now());
  const cutoff = latest - days * DAY_MS;
  const recent = sorted.filter((item) => {
    const value = newsDate(item);
    return Number.isFinite(value) && value >= cutoff;
  });

  const tagCounts = new Map();
  const sectorCounts = new Map();
  const sourceCounts = new Map();
  for (const item of recent) {
    for (const tag of item.tags || []) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    if (item.sector) {
      sectorCounts.set(item.sector, (sectorCounts.get(item.sector) ?? 0) + 1);
    }
    if (item.source_name) {
      sourceCounts.set(item.source_name, (sourceCounts.get(item.source_name) ?? 0) + 1);
    }
  }

  const topTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
    .slice(0, options.tagLimit ?? 24);
  const topSectors = [...sectorCounts.entries()].sort((a, b) => b[1] - a[1]);
  const topSources = [...sourceCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
    .slice(0, options.sourceLimit ?? 10);
  const tagHighlights = topTags.slice(0, options.highlightLimit ?? 6).map(([tag, count]) => ({
    tag,
    count,
    items: sorted.filter((item) => (item.tags || []).includes(tag)).slice(0, 3),
  }));

  return {
    sorted,
    recent,
    tagCounts,
    sectorCounts,
    sourceCounts,
    topTags,
    topSectors,
    topSources,
    tagHighlights,
    featured: recent.slice(0, options.featureLimit ?? 6),
    maxSector: topSectors[0]?.[1] ?? 1,
    maxSource: topSources[0]?.[1] ?? 1,
    rangeStart: recent.length > 0 ? newsDate(recent[recent.length - 1]) : null,
    rangeEnd: recent.length > 0 ? newsDate(recent[0]) : null,
    latest,
    cutoff,
  };
}
