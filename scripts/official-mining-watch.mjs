import fs from 'node:fs/promises';
import { findLinks } from './official-news-links.mjs';

const SOURCES = new URL('../agent/official-mining-sources.json', import.meta.url);
const LEADS = new URL('../agent/drafts/official-mining-leads.json', import.meta.url);
const HEALTH = new URL('../agent/drafts/official-mining-health.json', import.meta.url);
const sources = JSON.parse(await fs.readFile(SOURCES, 'utf8'));
let existing = [];
try { existing = JSON.parse(await fs.readFile(LEADS, 'utf8')); } catch {}
const already = new Map(existing.map(item => [item.id,item]));

async function scan(source) {
  const time=Date.now();
  try {
    let html='';
    let fetchedUrl='';
    let lastError='';
    for (const candidateUrl of [source.url,...(source.fallback_urls || [])]) {
      try {
        const response=await fetch(candidateUrl,{
          signal:AbortSignal.timeout(15000),
          headers:{'user-agent':'MakineNabziOEMWatch/1.0 (+https://makinenabzi.com)','accept':'text/html'}
        });
        if(!response.ok)throw new Error('HTTP '+response.status);
        const body=await response.text();
        if(!/html/i.test(response.headers.get('content-type') || '') && !/<html/i.test(body))
          throw new Error('HTML expected');
        html=body;
        fetchedUrl=candidateUrl;
        break;
      } catch(e) { lastError=String(e?.message || e); }
    }
    if (!fetchedUrl)throw new Error(lastError || 'All source URLs unavailable');
    const items=findLinks(html,{...source,url:fetchedUrl},already);
    const unseen=items.filter(x=>!already.has(x.id));
    return {source:source.name,url:fetchedUrl,ok:true,links:items.length,new_links:unseen.length,
      checked_at:new Date().toISOString(),duration_ms:Date.now()-time,items};
  } catch(error) {
    return {source:source.name,url:source.url,ok:false,links:0,new_links:0,
      checked_at:new Date().toISOString(),duration_ms:Date.now()-time,
      error:String(error?.message || error),items:[]};
  }
}
const results=await Promise.all(sources.map(scan));
const discovered=results.flatMap(r=>r.items);
const unique=new Map(existing.map(x=>[x.id,x]));
for (const item of discovered) unique.set(item.id,item);
const ordered=[...unique.values()].sort((a,b)=>Date.parse(b.first_seen_at)-Date.parse(a.first_seen_at)).slice(0,250);

await fs.mkdir(new URL('../agent/drafts/',import.meta.url),{recursive:true});
await fs.writeFile(LEADS,JSON.stringify(ordered,null,2)+'\n');
await fs.writeFile(HEALTH,JSON.stringify(results.map(({items,...r})=>r),null,2)+'\n');
console.log(JSON.stringify({sources:sources.length,ok:results.filter(x=>x.ok).length,
  failed:results.filter(x=>!x.ok).length,new_leads:results.reduce((a,b)=>a+b.new_links,0),
  total_leads:ordered.length,source_health:results.map(({items,...r})=>r)},null,2));
