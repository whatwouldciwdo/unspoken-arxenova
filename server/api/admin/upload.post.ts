import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { requireAdmin } from "../../utils/auth";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const form = await readMultipartFormData(event);
  const file = form?.find((item) => item.name === "file" && item.data);

  if (!file || !file.data) {
    throw createError({ statusCode: 400, statusMessage: "Tidak ada file yang diupload" });
  }

  const origName = file.filename || "upload.bin";
  const ext = path.extname(origName).toLowerCase() || ".jpg";
  const allowed = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg", ".mp3", ".wav", ".ogg", ".m4a", ".pdf"]);
  if (!allowed.has(ext)) {
    throw createError({ statusCode: 400, statusMessage: `Format file ${ext} tidak didukung` });
  }

  const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const uploadDir = path.resolve(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, safeName), file.data);

  return { ok: true, url: `/uploads/${safeName}` };
});
