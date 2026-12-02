import fs from "node:fs";
import path from "node:path";

export interface DatabaseSchema {
  siteConfig: any;
  aboutData: any;
  casesData: Record<string, any>;
}

const DB_DIR = path.resolve(process.cwd(), "storage");
const DB_PATH = path.join(DB_DIR, "database.json");

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    throw createError({
      statusCode: 500,
      statusMessage: "storage/database.json tidak ditemukan",
    });
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  const db = JSON.parse(raw) as DatabaseSchema;
  function normalizeBrand(record: any, key: string) {
    if (typeof record?.[key] === "string") {
      record[key] = record[key].replace(/\b(?:Mosbyfiles|(?:Mosby|Dzul)['’]s Files?)\b/gi, "Dzul's Files");
    }
  }
  normalizeBrand(db.siteConfig, "logoText");
  for (const seo of [db.siteConfig?.seo, db.aboutData?.seo]) {
    normalizeBrand(seo, "title");
    normalizeBrand(seo, "description");
  }
  for (const story of Object.values(db.casesData)) normalizeBrand(story, "seoTitle");
  return db;
}

export function writeDb(data: DatabaseSchema): void {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}
