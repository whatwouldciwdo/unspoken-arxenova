import { MOSBY_LOGO_SVG, ABOUT_SIGNATURE_HTML } from "../js/svg-assets.js";

export { MOSBY_LOGO_SVG, ABOUT_SIGNATURE_HTML };

export const TAG_SIDE_PATH =
  "M1.1449 -2.54901e-05L-521.145 -2.66006e-06C-531.065 -2.22644e-06 -540.343 4.90374 -545.932 13.0999L-558.55 31.6066C-563.837 39.3607 -572.615 44 -582 44L62 44C52.6151 44 43.8369 39.3607 38.5499 31.6066L25.9318 13.0999C20.3434 4.90373 11.0649 -2.59237e-05 1.1449 -2.54901e-05Z";

export function isLightHex(hex = "#1E4BD7"): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
}

export function getTextColorForBg(bgColor?: string, explicitTheme?: string): string {
  if (explicitTheme === "dark") return "#000";
  if (explicitTheme === "light") return "#fff";
  return isLightHex(bgColor) ? "#000" : "#fff";
}

export function resolveResponsiveTransform(t: any, width = 1440): any {
  if (!t) return {};
  const merged: any = { ...t };
  if (width <= 1024 && t.mobileLg) {
    for (const [k, v] of Object.entries(t.mobileLg)) if (v !== "" && v != null) merged[k] = v;
  }
  if (width <= 768 && t.mobileMd) {
    for (const [k, v] of Object.entries(t.mobileMd)) if (v !== "" && v != null) merged[k] = v;
  }
  if (width <= 480 && t.mobileSm) {
    for (const [k, v] of Object.entries(t.mobileSm)) if (v !== "" && v != null) merged[k] = v;
  }
  return merged;
}

export function computeBoxTransform(tRaw: any, viewportWidth = 1440, defaultWidth = "100%") {
  const t = resolveResponsiveTransform(tRaw, viewportWidth);
  const hasX = t.positionX !== undefined && t.positionX !== "" && t.positionX !== null;
  const hasY = t.positionY !== undefined && t.positionY !== "" && t.positionY !== null;
  const xVal = hasX ? `${t.positionX}%` : "auto";
  const yVal = hasY ? `${t.positionY}%` : "auto";
  const left = t.xReversed ? "auto" : xVal;
  const right = t.xReversed ? xVal : "auto";
  const top = t.yReversed ? "auto" : yVal;
  const bottom = t.yReversed ? yVal : "auto";
  const zIndex = t.zIndex !== undefined && t.zIndex !== "" && t.zIndex !== null ? String(t.zIndex) : "initial";
  const width = t.width !== undefined && t.width !== "" && t.width !== null ? `${t.width}%` : defaultWidth;
  const transformOrigin = t.transformOrigin || "center";
  const rotation = t.rotation !== undefined && t.rotation !== "" && t.rotation !== null ? `${t.rotation}deg` : "0deg";
  return { left, right, top, bottom, zIndex, width, transformOrigin, rotation, raw: t };
}

export function numUnit(val: any, unit = "%", fallback = "auto"): string {
  if (val === "" || val === null || val === undefined) return fallback;
  const s = String(val).trim();
  if (!s) return fallback;
  if (s === "auto" || s === "initial") return s;
  return `${s}${unit}`;
}

export function toEmbedUrl(rawUrl = ""): string {
  if (!rawUrl) return "";
  const iframeMatch = rawUrl.match(/src=["']([^"']+)["']/i);
  const url = iframeMatch ? iframeMatch[1] : rawUrl.trim();
  const ytWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatch) return `https://www.youtube.com/embed/${ytWatch[1]}?autoplay=1&rel=0`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo && !url.includes("player.vimeo.com")) return `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`;
  return url;
}
