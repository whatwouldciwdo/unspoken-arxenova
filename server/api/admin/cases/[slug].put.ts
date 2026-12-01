import { requireAdmin } from "../../../utils/auth";
import { readDb, writeDb } from "../../../utils/db";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const slug = getRouterParam(event, "slug");
  if (!slug) throw createError({ statusCode: 400, statusMessage: "Missing slug" });

  const body = await readBody<{ caseData: any; groupId?: string }>(event);
  if (!body?.caseData) {
    throw createError({ statusCode: 400, statusMessage: "Missing caseData" });
  }

  const db = readDb();
  const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  db.casesData[cleanSlug] = { ...body.caseData, slug: cleanSlug };

  // Sync group membership if groupId is provided
  if (body.groupId) {
    for (const g of db.siteConfig.groups) {
      g.caseSlugs = g.caseSlugs.filter((s: string) => s !== cleanSlug);
      if (g.id === body.groupId) {
        g.caseSlugs.push(cleanSlug);
      }
    }
  } else {
    // Ensure slug belongs to at least one group
    const existsInAny = db.siteConfig.groups.some((g: any) => g.caseSlugs.includes(cleanSlug));
    if (!existsInAny && db.siteConfig.groups.length > 0) {
      db.siteConfig.groups[0].caseSlugs.push(cleanSlug);
    }
  }

  writeDb(db);
  return { ok: true, slug: cleanSlug, db };
});
