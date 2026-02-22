import { getUsers } from "../lib/db/queries/users.js";
import { readConfig } from "../config.js";

export async function handlerUsers(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const config = readConfig();
  const currentUser = config.current_user_name;

  const allUsers = await getUsers();

  for (const user of allUsers) {
    if (user.name === currentUser) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  }
}
