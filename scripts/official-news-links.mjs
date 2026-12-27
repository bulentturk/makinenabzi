import crypto from 'node:crypto';
import { hasUndergroundContext } from './news-context.mjs';

function plain(text='') {
  return text
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
    .replace(/<[^>]*>/g,' ')
    .replace(/&amp;/gi,'&').replace(/&quot;/gi,'"')
    .replace(/&#39;|&apos;/gi,"'").replace(/&nbsp;/gi,' ')
    .replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')
    .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
    .replace(/\s+/g,' ').trim();
}

function sameHost(a,b) {
  return a.hostname.replace(/^www\./,'') === b.hostname.replace(/^www\./,'');
}

const topic = /\b(underground|mining|mine|loader|haul|truck|drill|bolter|scaler|shotcrete|emulsion|charging|autonom|automation|battery|electric|equipment|vehicle|fleet|rock|tunnel|safety|support|hydraulic|hydrostatic|robotic|remote|new|launch|innovation|elektr|yeralt|maden)\b/i;

export function findLinks(html,source,already=new Map(),now=Date.now()) {
  const base = new URL(source.url);
  const matches = [...html.matchAll(/<a\b([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*)>([\s\S]*?)<\/a>/gi)];
  const pattern = new RegExp(source.article_path,'i');
  const found = new Map();
  const sourceTopic = source.title_pattern ? new RegExp(source.title_pattern,'iu') : topic;
  for (const match of matches) {
    let uri;
    try { uri = new URL(match[2],base); } catch { continue; }
    if (!/^https?:$/.test(uri.protocol) || !sameHost(uri,base) || !pattern.test(uri.pathname)) continue;
    uri.hash='';uri.search='';
    const title = plain(match[4]);
    // YILPORT's dated news cards also carry a relevant technical teaser.
    let context = title;
    let dateHint = null;
    if (source.date_strategy === 'url_ymd') {
      const parts = /^\/news\/(20\d{2})\/(\d{2})\/(\d{2})\//.exec(uri.pathname);
      if (parts) dateHint = parts.slice(1).join('-');
    } else if (source.date_strategy === 'yilport_card') {
      const start = html.lastIndexOf('<article',match.index);
      const end = html.indexOf('</article>',match.index);
      if (start >= 0 && end > match.index && end-start < 12000) {
        const card = html.slice(start,end);
        context += ' ' + plain(/<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(card)?.[1] || '');
        const stamp = plain(/<time\b[^>]*>([\s\S]*?)<\/time>/i.exec(card)?.[1] || '');
        const date = new Date(stamp + ' UTC');
        if (stamp && Number.isFinite(date.getTime())) dateHint = date.toISOString().slice(0,10);
      }
    }
    if (title.length < (source.date_strategy === 'url_ymd' ? 10 : 26) || title.length > 260 || !sourceTopic.test(context)) continue;
    // Even an explicit list date is a hint, not a verified article publication date.
    if (source.date_strategy && !dateHint) continue;
    if (dateHint && (!Number.isFinite(Date.parse(dateHint)) || Date.parse(dateHint) < now-14*86400000 || Date.parse(dateHint) > now+86400000)) continue;
    const id=crypto.createHash('sha1').update(uri.href).digest('hex').slice(0,16);
    found.set(id,{id,source_name:source.name,source_url:uri.href,title_original:title,
      sector:source.sector || 'madencilik',subsector:(source.sector || 'madencilik') === 'madencilik' && (hasUndergroundContext(title) || (source.date_strategy === 'url_ymd' && /トンネル|坑内/.test(title))) ? 'yeraltı-madenciliği' : null,
      status:'lead',source_type:source.kind || 'official_manufacturer',verified_publication_date:false,
      ...(dateHint ? {publication_date_hint:dateHint} : {}),
      first_seen_at:already.get(id)?.first_seen_at || new Date(now).toISOString()});
  }
  return [...found.values()].slice(0,25);
}

