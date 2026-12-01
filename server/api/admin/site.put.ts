import { requireAdmin } from "../../utils/auth";
import { readDb, writeDb } from "../../utils/db";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const body = await readBody<{ siteConfig?: any; aboutData?: any }>(event);
  const db = readDb();

  if (body.siteConfig) db.siteConfig = body.siteConfig;
  if (body.aboutData) db.aboutData = body.aboutData;

  writeDb(db);
  return { ok: true, db };
});
