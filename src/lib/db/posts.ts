import { db } from "../db";
import { posts, feeds, feedFollows } from "../schema";
import { eq, desc, inArray } from "drizzle-orm";

export async function createPost(data: {
  title: string;
  url: string;
  description: string | null;
  publishedAt: Date | null;
  feedId: string;
}) {
  try {
    await db.insert(posts).values(data);
  } catch (err: any) {
    // Silently skip duplicate URLs
    if (err.message?.includes("unique") || err.code === "23505") return;
    throw err;
  }
}

export async function getPostsForUser(userId: string, limit: number = 2) {
  const followed = await db
    .select({ feedId: feedFollows.feedId })
    .from(feedFollows)
    .where(eq(feedFollows.userId, userId));

  if (followed.length === 0) return [];

  const feedIds = followed.map((f) => f.feedId);

  return db
    .select({
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .where(inArray(posts.feedId, feedIds))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}