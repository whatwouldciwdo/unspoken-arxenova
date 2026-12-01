// ============================================================================
// SHARED HELPERS & EXACT SVG COMPONENTS
// ============================================================================

import { MOSBY_LOGO_SVG } from "./svg-assets.js";

export function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function getThemeTextColor(theme, fallback = "#fff") {
  if (theme === "light") return "#000";
  if (theme === "dark") return "#fff";
  return fallback;
}

export function isLightHex(hex = "#1E4BD7") {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.65;
}

export function getTextColorForBg(bgColor, explicitTheme) {
  if (explicitTheme === "light") return "#000";
  if (explicitTheme === "dark") return "#fff";
  return isLightHex(bgColor) ? "#000" : "#fff";
}

export const TAG_SIDE_PATH =
  "M1.1449 -2.54901e-05L-521.145 -2.66006e-06C-531.065 -2.22644e-06 -540.343 4.90374 -545.932 13.0999L-558.55 31.6066C-563.837 39.3607 -572.615 44 -582 44L62 44C52.6151 44 43.8369 39.3607 38.5499 31.6066L25.9318 13.0999C20.3434 4.90373 11.0649 -2.59237e-05 1.1449 -2.54901e-05Z";

export function renderTag({ label, textColor, bgColor, visible, scopeAttr = "data-v-4f4c0f3b" }) {
  if (visible) {
    return `
      <div class="tag is-visible" aria-hidden="false" ${scopeAttr} style="--v6f758720:${textColor};--f1cdd82a:${bgColor};" data-v-62db4139>
        <svg class="tag__side tag__start" viewBox="0 0 62 44" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" data-v-62db4139 data-v-94de6103>
          <path d="${TAG_SIDE_PATH}" fill="currentColor" data-v-94de6103></path>
        </svg>
        <div class="tag__middle" data-v-62db4139><span data-v-62db4139>${escapeHtml(label)}</span></div>
        <svg class="tag__side tag__end" viewBox="0 0 62 44" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" data-v-62db4139 data-v-94de6103>
          <path d="${TAG_SIDE_PATH}" fill="currentColor" data-v-94de6103></path>
        </svg>
      </div>
    `;
  }
  return `
    <div class="tag" aria-hidden="true" ${scopeAttr} style="--v6f758720:${textColor};--f1cdd82a:${bgColor};" data-v-62db4139>
      <div class="tag__side-dummy tag__start" data-v-62db4139 data-v-94de6103></div>
      <div class="tag__middle" data-v-62db4139><span data-v-62db4139>${escapeHtml(label)}</span></div>
      <div class="tag__side-dummy tag__end" data-v-62db4139 data-v-94de6103></div>
    </div>
  `;
}

export const ARROW_DOWN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify iconify--custom" width="1em" height="1em" viewBox="0 0 12 12" data-v-6315b3c1><g fill="none"><path d="M2.5 3.75L6.17542 8.25L9.5 3.75" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

export const CLOSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify iconify--material-symbols" width="1.25em" height="1.25em" viewBox="0 0 24 24" data-v-d7ef9e52><path fill="currentColor" d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"/></svg>`;

export const PLAY_CIRCLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify iconify--material-symbols-light" style="color:#fff;font-size:3rem;" width="1em" height="1em" viewBox="0 0 24 24" data-v-81f41c7c><path fill="currentColor" d="m10.939 14.98l3.836-2.47q.292-.183.292-.508t-.292-.512l-3.837-2.47q-.298-.212-.618-.037t-.32.546v4.942q0 .371.32.546t.618-.036M12.003 21q-1.866 0-3.51-.708q-1.643-.709-2.859-1.924t-1.925-2.856T3 12.003t.709-3.51Q4.417 6.85 5.63 5.634t2.857-1.925T11.997 3t3.51.709q1.643.708 2.859 1.922t1.925 2.857t.709 3.509t-.708 3.51t-1.924 2.859t-2.856 1.925t-3.509.709M12 20q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8"/></svg>`;

export const AUDIO_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify" style="font-size:1.5rem;" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M8 19V5l11 7z"/></svg>`;

export const AUDIO_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify" style="font-size:1.5rem;" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M6 19V5h4v14zm8 0V5h4v14z"/></svg>`;

export const PAPERCLIP_SVG = `<svg class="paperclip" viewBox="0 0 24 107" fill="none" xmlns="http://www.w3.org/2000/svg" data-v-a197f297 data-v-a6016b79><path d="M2.05513 5.28193C4.21232 2.09502 7.8614 0.000174314 11.9995 3.55316e-05C18.6269 3.55316e-05 23.9995 5.37279 23.9996 12.0001L24.0003 95.0002C24.0003 101.628 18.6275 107 12.0002 107C5.37279 107 0.00010339 101.628 0.00010339 95.0002L0.00010339 42.905H1.99989L1.99989 95.0002C1.99989 100.523 6.47735 105.001 12.0002 105.001C17.5229 105 22.0005 100.523 22.0005 95.0002L21.9998 12.0001C21.9997 6.47745 17.5229 2.00066 12.0002 2.00051C8.34976 2.00051 5.15651 3.95666 3.41065 6.87775L2.05513 5.28193Z" fill="currentColor" data-v-a6016b79></path></svg>`;

export function resolveResponsiveTransform(t) {
  if (!t) return {};
  const w = window.innerWidth;
  let merged = { ...t };
  if (w <= 1024 && t.tablet) {
    for (const [k, v] of Object.entries(t.tablet)) if (v !== "" && v != null) merged[k] = v;
  }
  if (w <= 768 && t.mobileLg) {
    for (const [k, v] of Object.entries(t.mobileLg)) if (v !== "" && v != null) merged[k] = v;
  }
  if (w <= 480 && t.mobile) {
    for (const [k, v] of Object.entries(t.mobile)) if (v !== "" && v != null) merged[k] = v;
  }
  return merged;
}

export function renderHeader(siteConfig, currentPath) {
  const navHtml = (siteConfig.nav || [])
    .map(item => {
      const isActive = currentPath === item.url;
      return `<a href="${item.url}" data-nav class="the-nav__item${isActive ? " router-link-exact-active" : ""}" data-v-ef15606b data-v-300b7ff9>${escapeHtml(item.text)}</a>`;
    })
    .join("");

  return `
    <header class="the-header" id="site-header" data-v-a5248def>
      <div class="the-header__content container" data-v-a5248def>
        <div class="the-header__logo" data-v-a5248def>
          <a href="/" data-nav aria-label="Mosby's Files Home" data-v-a5248def>
            ${MOSBY_LOGO_SVG}
          </a>
        </div>
        <nav class="the-nav" data-v-a5248def data-v-ef15606b>
          ${navHtml}
        </nav>
      </div>
    </header>
  `;
}

export function toEmbedUrl(rawUrl = "") {
  if (!rawUrl) return "";
  // Extract iframe src if full iframe HTML was stored
  const iframeMatch = rawUrl.match(/src=["']([^"']+)["']/i);
  const url = iframeMatch ? iframeMatch[1] : rawUrl.trim();
  // Convert standard YouTube watch URL to embed
  const ytWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatch) return `https://www.youtube.com/embed/${ytWatch[1]}?autoplay=1&rel=0`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo && !url.includes("player.vimeo.com")) return `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`;
  return url;
}
