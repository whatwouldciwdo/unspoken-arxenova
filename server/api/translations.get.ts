import fs from "node:fs";
import path from "node:path";

const CACHE_PATH = path.resolve(process.cwd(), "storage", "translations-de.json");

export default defineEventHandler(() => {
  if (!fs.existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return {};
  }
});
