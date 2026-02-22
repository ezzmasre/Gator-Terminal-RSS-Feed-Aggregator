// drizzle.config.js
import { defineConfig } from "drizzle-kit";
import fs from "fs";

// Read your config file
const rawConfig = fs.readFileSync("./.gatorconfig.json", "utf-8");
const config = JSON.parse(rawConfig);

export default defineConfig({
  schema: "src/lib/db/schema.ts",
  out: "src/lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgres://postgres:postgres@localhost:5432/gator?sslmode=disable",
  },
});
