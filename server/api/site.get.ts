import { readDb } from "../utils/db";

export default defineEventHandler(() => {
  const db = readDb();
  const sanitizedCases: Record<string, any> = {};
  for (const [slug, c] of Object.entries<any>(db.casesData || {})) {
    if (Array.isArray(c?.vault)) {
      const { vault, ...rest } = c;
      sanitizedCases[slug] = {
        ...rest,
        vaultMeta: {
          enabled: true,
          activeCount: vault.filter((e: any) => String(e?.code || "").trim()).length,
          totalSlots: Number(c.vaultSlots || Math.max(7, vault.length)),
        },
      };
    } else {
      sanitizedCases[slug] = c;
    }
  }
  return {
    ...db,
    casesData: sanitizedCases,
  };
});
