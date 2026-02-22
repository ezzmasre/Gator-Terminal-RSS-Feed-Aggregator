import { deleteAllUsers } from "../lib/db/queries/users.js";

export async function handlerReset(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  await deleteAllUsers();
  console.log("Database reset successfully");
}
