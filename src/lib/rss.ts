import { XMLParser } from "fast-xml-parser";
import { RSSFeed, RSSItem } from "./types";

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  // fetch XML
  const res = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch feed: ${res.status}`);
  }

  const xmlText = await res.text();

  // parse XML
  const parser = new XMLParser();
  const data = parser.parse(xmlText);

  // validate structure
  if (!data?.rss?.channel) {
    throw new Error("Invalid RSS: missing channel");
  }

  const channel = data.rss.channel;

  if (!channel.title || !channel.link || !channel.description) {
    throw new Error("Invalid RSS: missing channel metadata");
  }

  // normalize items
  let rawItems = [];
  if (channel.item) {
    rawItems = Array.isArray(channel.item)
      ? channel.item
      : [channel.item];
  }

  const items: RSSItem[] = [];

  for (const item of rawItems) {
    if (
      item.title &&
      item.link &&
      item.description &&
      item.pubDate
    ) {
      items.push({
        title: item.title,
        link: item.link,
        description: item.description,
        pubDate: item.pubDate,
      });
    }
  }

  return {
    channel: {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      item: items,
    },
  };
}
