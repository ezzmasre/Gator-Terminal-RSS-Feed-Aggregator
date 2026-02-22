import { defineConfig } from "drizzle-kit";
import { readConfig } from "./src/config.js"; // <- ESM requires .js extension

const cfg = readConfig();

export default defineConfig({
  schema: "src/lib/db/schema.ts",         // path to your schema file
  out: "src/lib/db/migrations",           // where migrations will be generated
  dialect: "postgresql",
  dbCredentials: {
    url: cfg.db_url,                      // reads from ~/.gatorconfig.json
  },
});
