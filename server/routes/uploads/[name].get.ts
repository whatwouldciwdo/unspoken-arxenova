import fs from "node:fs";
import path from "node:path";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".pdf": "application/pdf",
};

export default defineEventHandler((event) => {
  const name = getRouterParam(event, "name") || "";
  const safe = path.basename(name);
  const fullPath = path.resolve(process.cwd(), "public", "uploads", safe);
  if (!fs.existsSync(fullPath)) {
    throw createError({ statusCode: 404, statusMessage: "File not found" });
  }
  const ext = path.extname(safe).toLowerCase();
  setHeader(event, "Content-Type", MIME[ext] || "application/octet-stream");
  setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");
  return sendStream(event, fs.createReadStream(fullPath));
});
