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

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildRssXml(feed: { articles: FeedArticle[] }): string {
  const lastBuild = new Date().toUTCString();
  const items = feed.articles
    .map((article) => {
      const link = `${SITE}/haberler/${article.slug}/`;
      return [
        "    <item>",
        `      <title>${xmlEscape(article.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>`,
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
    `    <link>${SITE}/haberler/</link>`,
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
    if (token.length < 16) {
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
