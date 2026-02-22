// src/config.ts
import fs from "fs";
import os from "os";
import path from "path";

const CONFIG_PATH = path.join(os.homedir(), ".gatorconfig.json");

interface Config {
  current_user_name?: string;
}

// Safe read: return empty object if config missing
export function readConfig(): Config {
  try {
    if (!fs.existsSync(CONFIG_PATH)) return {};
    const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    return {};
  }
}

// Safe set: create config if missing
export function setUser(name: string) {
  const cfg = readConfig();
  cfg.current_user_name = name;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf-8");
}