// ---------- command system types ----------
export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type CommandsRegistry = Record<string, CommandHandler>;

// ---------- command registry helpers ----------
export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
): void {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const handler = registry[cmdName];
  if (!handler) throw new Error(`Unknown command: ${cmdName}`);
  await handler(cmdName, ...args);
}

// ---------- IMPORTS ----------
import { readConfig } from "./config";
import { db } from "./lib/db";
import { users, feeds, feedFollows } from "./lib/db/schema";
import { eq, and } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

import { handlerAgg } from "./handlers/agg";
import { handlerLogin } from "./handlers/login";
import { handlerRegister } from "./handlers/register";
import { handlerReset } from "./handlers/reset";

// ---------- TYPES ----------
type User = InferSelectModel<typeof users>;

type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

// ---------- MIDDLEWARE ----------
export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const config = readConfig();
    if (!config.current_user_name) {
      console.error("No user logged in.");
      process.exit(1);
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.name, config.current_user_name));

    if (!user) throw new Error(`User ${config.current_user_name} not found`);

    await handler(cmdName, user, ...args);
  };
}
export async function handlerUnfollow(cmdName: string, user: User, url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  if (!feed) { console.log("Feed not found."); return; }

  await db
    .delete(feedFollows)
    .where(and(eq(feedFollows.userId, user.id), eq(feedFollows.feedId, feed.id)));

  console.log(`Unfollowed ${feed.name}`);
}

// ---------- HELPERS ----------
async function createFeedFollow(userId: string, feedId: string) {
  await db.insert(feedFollows).values({ userId, feedId });
}

async function getFeedFollowsForUser(userId: string) {
  return await db
    .select({ feedName: feeds.name })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId));
}

// ---------- COMMANDS (UserCommandHandler signature) ----------

export async function handlerFollow(cmdName: string, user: User, url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  if (!feed) { console.log("Feed not found."); return; }

  await createFeedFollow(user.id, feed.id);
  console.log(`User ${user.name} is now following feed ${feed.name}`);
}

export async function handlerFollowing(cmdName: string, user: User) {
  const follows = await getFeedFollowsForUser(user.id);
  if (follows.length === 0) { console.log("You are not following any feeds."); return; }
  for (const f of follows) console.log(f.feedName);
}

export async function handlerAddFeed(cmdName: string, user: User, name: string, url: string) {
  if (!name || !url) {
    console.error("Usage: addfeed <name> <url>");
    process.exit(1);
  }

  const [feed] = await db
    .insert(feeds)
    .values({ name, url, userId: user.id })
    .returning();

  console.log("Feed created:");
  console.log("ID:", feed.id);
  console.log("Name:", feed.name);
  console.log("URL:", feed.url);
  console.log("Added by:", user.name);
  console.log("Created at:", feed.createdAt);

  await createFeedFollow(user.id, feed.id);
}

export async function listFeedsCommand() {
  const allFeeds = await db
    .select({ feedName: feeds.name, feedUrl: feeds.url, userName: users.name })
    .from(feeds)
    .leftJoin(users, eq(users.id, feeds.userId));

  if (allFeeds.length === 0) { console.log("No feeds found."); return; }
  for (const feed of allFeeds) {
    console.log(`${feed.feedName} (by ${feed.userName}) - ${feed.feedUrl}`);
  }
}

// ---------- EXPORT ----------
export {
  handlerAgg,
  handlerLogin,
  handlerRegister,
  handlerReset,
};