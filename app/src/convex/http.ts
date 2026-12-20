import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();

auth.addHttpRoutes(http);

const SITE = "https://makinenabzi.com";

interface FeedArticle {
  slug: string;
  title: string;
  summary: string;
  category: string;
  source: string;
  readingMinutes: number;
  publishedAt: number;
}

// Üretilen kod biçimi (bkz. rss.ts).
const RSS_TOKEN_PATTERN = /^[a-f0-9]{32}$/;

// XML 1.0'da izin verilmeyen denetim karakterlerini atar, sonra özel
// karakterleri kaçırır. Başlık, özet, kategori ve adres alanlarında kullanılır.
function xmlEscape(value: string): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rssDate(timestamp: number): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? new Date(0).toUTCString()
    : date.toUTCString();
}

function buildRssXml(feed: { articles: FeedArticle[] }): string {
  const lastBuild = new Date().toUTCString();
  const items = feed.articles
    .map((article) => {
      const link = `${SITE}/haberler/${article.slug}/`;
      return [
        "    <item>",
        `      <title>${xmlEscape(article.title)}</title>`,
        `      <link>${xmlEscape(link)}</link>`,
        `      <guid isPermaLink="true">${xmlEscape(link)}</guid>`,
        `      <pubDate>${rssDate(article.publishedAt)}</pubDate>`,
        `      <category>${xmlEscape(article.category)}</category>`,
        `      <description>${xmlEscape(article.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Makine Nabzı · Kişisel akış</title>",
    `    <link>${xmlEscape(`${SITE}/haberler/`)}</link>`,
    "    <description>Takip listenize göre süzülen Makine Nabzı haberleri.</description>",
    "    <language>tr</language>",
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

function textResponse(message: string, status: number): Response {
  return new Response(message, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

// Kişisel RSS: /rss/<kod>.xml (kod üyenin takip listesine bağlıdır).
http.route({
  pathPrefix: "/rss/",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const pathname = new URL(req.url).pathname;
    const token = pathname
      .replace(/^\/rss\//, "")
      .replace(/\.xml$/, "")
      .replace(/\/$/, "");
    if (!RSS_TOKEN_PATTERN.test(token)) {
      return textResponse("Geçersiz RSS bağlantısı.", 404);
    }
    const feed = await ctx.runQuery(internal.rss.personalFeed, { token });
    if (!feed) {
      return textResponse(
        "Bu RSS bağlantısı geçerli değil. Bağlantı yenilenmiş olabilir; Hesabım sayfanızdan yeni adresi kopyalayın.",
        404,
      );
    }
    return new Response(buildRssXml(feed), {
      status: 200,
      headers: {
        "content-type": "application/rss+xml; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }),
});

export default http;
