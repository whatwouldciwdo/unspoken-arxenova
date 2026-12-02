import { readDb } from "../../utils/db";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ slug?: string; code?: string }>(event);
  const slug = String(body?.slug || "the-cipher").trim();
  const code = String(body?.code || "").trim().toLowerCase();

  if (!code) {
    return { ok: false };
  }

  const db = readDb();
  const caseObj: any = db.casesData?.[slug];
  const entries: any[] = Array.isArray(caseObj?.vault) ? caseObj.vault : [];
  const match = entries.find((e) => String(e?.code || "").trim().toLowerCase() === code);

  if (!match) {
    return { ok: false };
  }

  return {
    ok: true,
    entry: {
      id: match.id,
      code: match.code,
      refLabel: match.refLabel || "",
      sourceFolder: match.sourceFolder || "",
      title: match.title || "",
      subtitle: match.subtitle || "",
      bodyHtml: match.bodyHtml || "",
      image: match.image || "",
      audioSrc: match.audioSrc || "",
      translations: match.translations || {},
    },
  };
});
