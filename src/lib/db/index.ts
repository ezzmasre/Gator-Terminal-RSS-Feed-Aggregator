import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";       // <-- must include .js
import { readConfig } from "../../config.js"; // <-- must include .js

const cfg = readConfig();
const conn = postgres(cfg.db_url);
export const db = drizzle(conn, { schema });
