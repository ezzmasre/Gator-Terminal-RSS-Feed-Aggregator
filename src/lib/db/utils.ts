import type { Feed, User } from "../schema";

export function printFeed(feed: Feed, user: User) {
  console.log(`Feed: ${feed.name}`);
  console.log(`URL: ${feed.url}`);
  console.log(`Added by: ${user.name}`);
  console.log(`Created at: ${feed.createdAt}`);
  console.log("------------");
}
