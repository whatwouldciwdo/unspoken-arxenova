import { requireAdmin } from "../../../utils/auth";
import { readDb, writeDb } from "../../../utils/db";

export default defineEventHandler((event) => {
  requireAdmin(event);
  const slug = getRouterParam(event, "slug");
  if (!slug) throw createError({ statusCode: 400, statusMessage: "Missing slug" });

  const db = readDb();
  delete db.casesData[slug];
  for (const g of db.siteConfig.groups) {
    g.caseSlugs = g.caseSlugs.filter((s: string) => s !== slug);
  }
  writeDb(db);
  return { ok: true, db };
});
