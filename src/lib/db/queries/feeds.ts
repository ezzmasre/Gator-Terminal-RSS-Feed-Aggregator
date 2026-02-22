import { db } from "../index";
import { feeds, users } from "../schema";
import type { InferModel } from "drizzle-orm";

// Type helper
export type Feed = InferModel<typeof feeds, "select">;

// Create a feed
export async function createFeed(name: string, url: string, userId: string) {
  const [result] = await db
    .insert(feeds)
    .values({ name, url, userId })
    .returning();
  return result;
}

// Print feed info
export function printFeed(feed: Feed, user: InferModel<typeof users, "select">) {
  console.log("Feed created:");
  console.log(`ID: ${feed.id}`);
  console.log(`Name: ${feed.name}`);
  console.log(`URL: ${feed.url}`);
  console.log(`Added by: ${user.name}`);
  console.log(`Created at: ${feed.createdAt}`);
}
