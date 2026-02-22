import { db } from "./index";        // your drizzle/db connection
import { users } from "./schema";    // your users table schema

export async function getUsers() {
  const result = await db.select().from(users);
  return result;
}
