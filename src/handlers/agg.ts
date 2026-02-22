import { db } from "../lib/db";
import { feeds } from "../lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { createPost } from "../lib/db/posts";

// ---------- RSS Parser ----------
interface RSSItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
}

interface RSSFeed {
  title: string;
  items: RSSItem[];
}

function getTag(content: string, tag: string): string {
  const match = content.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim() : "";
}

async function fetchFeed(url: string): Promise<RSSFeed> {
  const res = await fetch(url, { headers: { "User-Agent": "gator/1.0" } });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  const xml = await res.text();

  const title = getTag(xml, "title");
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const items: RSSItem[] = itemMatches.map((item) => ({
    title: getTag(item, "title"),
    link: getTag(item, "link"),
    description: getTag(item, "description"),
    pubDate: getTag(item, "pubDate"),
  }));

  return { title, items };
}

// ---------- DB Helpers ----------
async function markFeedFetched(feedId: string) {
  await db
    .update(feeds)
    .set({ lastFetchedAt: new Date(), updatedAt: new Date() })
    .where(eq(feeds.id, feedId));
}

async function getNextFeedToFetch() {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.lastFetchedAt} ASC NULLS FIRST`)
    .limit(1);
  return feed;
}

// ---------- Scraper ----------
async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) { console.log("No feeds to fetch."); return; }

  console.log(`\nFetching: ${feed.name} (${feed.url})`);
  await markFeedFetched(feed.id);

  let rssFeed: RSSFeed;
  try {
    rssFeed = await fetchFeed(feed.url);
  } catch (err: any) {
    console.error(`Error fetching feed: ${err.message}`);
    return;
  }

  console.log(`Found ${rssFeed.items.length} posts in "${rssFeed.title}"`);

  for (const item of rssFeed.items) {
    if (!item.link) continue;

    let publishedAt: Date | null = null;
    if (item.pubDate) {
      const parsed = new Date(item.pubDate);
      if (!isNaN(parsed.getTime())) publishedAt = parsed;
    }

    await createPost({
      title: item.title || "Untitled",
      url: item.link,
      description: item.description || null,
      publishedAt,
      feedId: feed.id,
    });
  }
}

// ---------- Duration Helpers ----------
function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (!match) throw new Error(`Invalid duration: "${durationStr}". Use e.g. 1s, 30s, 1m, 1h`);

  const value = parseInt(match[1]);
  switch (match[2]) {
    case "ms": return value;
    case "s":  return value * 1000;
    case "m":  return value * 60 * 1000;
    case "h":  return value * 60 * 60 * 1000;
    default:   throw new Error(`Unknown unit: ${match[2]}`);
  }
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${ms / 1000}s`;
  const m = Math.floor(ms / 60000);
  const s = (ms % 60000) / 1000;
  return `${m}m${s > 0 ? s + "s" : "0s"}`;
}

// ---------- Handler ----------
export async function handlerAgg(cmdName: string, durationStr: string) {
  if (!durationStr) {
    console.error("Usage: agg <time_between_reqs> (e.g. 1s, 30s, 1m)");
    process.exit(1);
  }

  const timeBetweenRequests = parseDuration(durationStr);
  console.log(`Collecting feeds every ${formatDuration(timeBetweenRequests)}`);

  const handleError = (err: Error) => console.error("Scrape error:", err.message);

  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("\nShutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}