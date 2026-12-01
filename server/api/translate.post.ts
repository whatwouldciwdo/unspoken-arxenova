import fs from "node:fs";
import path from "node:path";

const CACHE_PATH = path.resolve(process.cwd(), "storage", "translations-de.json");

function loadCache(): Record<string, string> {
  if (!fs.existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return {};
  }
}

function saveCache(map: Record<string, string>) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(map, null, 2), "utf8");
}

async function translateSingle(text: string, target = "de"): Promise<string> {
  // Preserve HTML tags by splitting on tags and translating text segments
  const parts = text.split(/(<[^>]+>)/g);
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part.startsWith("<") || !/[a-zA-Z]/.test(part)) {
      out.push(part);
      continue;
    }
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(part)}`;
      const res = await fetch(url);
      if (!res.ok) {
        out.push(part);
        continue;
      }
      const json: any = await res.json();
      const translated = Array.isArray(json?.[0]) ? json[0].map((seg: any) => seg?.[0] || "").join("") : part;
      out.push(translated || part);
    } catch {
      out.push(part);
    }
  }
  return out.join("");
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ texts?: string[]; target?: string }>(event);
  const texts = Array.isArray(body?.texts) ? body.texts : [];
  const target = body?.target || "de";

  const cache = loadCache();
  let changed = false;

  for (const txt of texts) {
    if (!txt || cache[txt]) continue;
    cache[txt] = await translateSingle(txt, target);
    changed = true;
  }

  if (changed) saveCache(cache);
  return { translations: cache };
});
