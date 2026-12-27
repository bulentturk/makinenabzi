import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { findLinks } from '../scripts/official-news-links.mjs';
const sources=JSON.parse(await fs.readFile(new URL('../agent/official-mining-sources.json',import.meta.url),'utf8'));
const byName=name=>sources.find(x=>x.name===name);
const now=Date.parse('2026-12-27T09:00:00Z');

test('Maeda: Japanese tunnel machinery with date hint, no stale or external links',()=>{
  const html='<a href="/news/2026/12/24/5842.html">国内初！トンネル工事用重ダンプのフル電動化モデル「MeDT30」を開発<br>走行試験</a><a href="/news/2026/08/06/5784.html">トンネル工事コンクリート吹付け機械</a><a href="https://other.example/news/2026/12/24/123.html">トンネル工事用重ダンプ</a>';
  const leads=findLinks(html,byName('Maeda Construction – Teknik Duyurular'),new Map(),now);
  assert.equal(leads.length,1);assert.equal(leads[0].publication_date_hint,'2026-12-24');assert.equal(leads[0].sector,'madencilik');assert.equal(leads[0].status,'lead');assert.equal(leads[0].verified_publication_date,false);
});

test('YILPORT: relevant dated technical teaser retained; general news excluded',()=>{
  const card=(slug,title,teaser)=>'<article class="nCard"><time>December 25, 2026</time><h4><a href="/en/media/'+slug+'">'+title+'</a></h4><p>'+teaser+'</p><a href="/en/media/'+slug+'">Read More</a></article>';
  const html=card('oslo','YILPORT Oslo Marks a Year of Cleaner Cargo Handling','Electric equipment at Sjursøya and automation in 2027.')+card('holiday','YILPORT Gävle Celebrates a Year of Growth','Our colleagues and season greetings.');
  const leads=findLinks(html,byName('YILPORT Newsroom'),new Map(),now);
  assert.equal(leads.length,1);assert.equal(leads[0].sector,'liman');assert.equal(leads[0].publication_date_hint,'2026-12-25');assert.equal(leads[0].verified_publication_date,false);assert.equal(leads[0].source_type,'official_operator');
});

test('Emirates: GSE only, no flying fleet/marketing, no fabricated publication date',()=>{
  const html='<a href="/media-centre/emirates-flight-catering-introduces-fully-electric-aircraft-catering-high-loader/">Emirates Flight Catering introduces fully electric aircraft catering high loader</a><a href="/media-centre/emirates-launches-new-aircraft-fleet/">Emirates launches new electric aircraft and fleet</a><a href="/media-centre/new-airport-lounge/">Emirates opens new airport lounge for passengers</a>';
  const leads=findLinks(html,byName('Emirates Media Centre'),new Map(),now);
  assert.equal(leads.length,1);assert.equal(leads[0].sector,'havaalani-gse');assert.equal(leads[0].status,'lead');assert.equal(leads[0].verified_publication_date,false);assert.equal(leads[0].publication_date_hint,undefined);
});
