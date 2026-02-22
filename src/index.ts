import {
  CommandsRegistry,
  registerCommand,
  runCommand,
  middlewareLoggedIn,
  handlerAddFeed,
  handlerFollow,
  handlerFollowing,
  listFeedsCommand,
  handlerAgg,
  handlerLogin,
  handlerRegister,
  handlerReset,
handlerUnfollow
} from "./commands.js";

import { handlerUsers } from "./handlers/users.js";

async function main() {
  const registry: CommandsRegistry = {};

  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "feeds", listFeedsCommand);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));

  // Middleware-wrapped commands
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));

  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Not enough arguments provided");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);

  try {
    await runCommand(registry, cmdName, ...cmdArgs);
    process.exit(0);
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }
}

main();