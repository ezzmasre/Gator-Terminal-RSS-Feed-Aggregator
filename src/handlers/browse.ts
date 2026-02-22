import { getPostsForUser } from "../lib/db/posts";

export async function handlerBrowse(cmdName: string, user: any, limitStr?: string) {
  const limit = limitStr ? parseInt(limitStr) : 2;

  const userPosts = await getPostsForUser(user.id, limit);

  if (userPosts.length === 0) {
    console.log("No posts found. Run `agg` first to fetch posts!");
    return;
  }

  for (const post of userPosts) {
    console.log(`\n========================================`);
    console.log(`Feed:  ${post.feedName}`);
    console.log(`Title: ${post.title}`);
    console.log(`URL:   ${post.url}`);
    if (post.publishedAt) console.log(`Date:  ${post.publishedAt.toDateString()}`);
    if (post.description) console.log(`Desc:  ${post.description.slice(0, 150)}...`);
  }
  console.log(`\n========================================`);
}