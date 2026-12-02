import { requireAdmin } from "../../utils/auth";
import { readDb, writeDb } from "../../utils/db";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const body = await readBody<{
    slug?: string;
    blurred?: boolean;
    mode?: "single" | "only-unblur" | "unblur-all" | "blur-all";
  }>(event);

  const db = readDb();
  const mode = body?.mode || "single";

  if (mode === "single" && body?.slug && db.casesData[body.slug]) {
    db.casesData[body.slug].blurred = Boolean(body.blurred);
  } else if (mode === "only-unblur" && body?.slug) {
    for (const [k, c] of Object.entries<any>(db.casesData)) {
      c.blurred = k !== body.slug;
    }
  } else if (mode === "unblur-all") {
    for (const c of Object.values<any>(db.casesData)) {
      c.blurred = false;
    }
  } else if (mode === "blur-all") {
    for (const c of Object.values<any>(db.casesData)) {
      c.blurred = true;
    }
  }

  writeDb(db);
  return { ok: true, db };
});
