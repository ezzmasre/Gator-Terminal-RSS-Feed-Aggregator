// src/handlers/register.ts
import { createUser, getUserByName } from "../lib/db/queries/users.js";
import { setUser } from "../config.js";

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (!args[0]) {
    throw new Error("Username required for register");
  }

  const name = args[0];

  const existing = await getUserByName(name);
  if (existing) throw new Error(`User ${name} already exists`);

  const user = await createUser(name);

  // Save current user to config
  setUser(name);

  console.log("User created successfully");
  console.log(user);
  console.log(`Logged in as ${name}`);
}