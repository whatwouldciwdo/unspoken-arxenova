// ============================================================================
// MAIN APPLICATION ROUTER, SMOOTH SCROLL, PAGE TRANSITIONS & LIGHTBOX POPUP
// ============================================================================

import { SITE_CONFIG } from "../data/site-config.js";
import { ABOUT_DATA } from "../data/about-data.js";
import { CASES_DATA } from "../data/cases-data.js";
import { renderHeader, CLOSE_SVG, toEmbedUrl, escapeHtml } from "./helpers.js";
import { renderHome, initHomeInteractions } from "./render-home.js";
import { renderAbout, initAboutInteractions } from "./render-about.js";
import { renderCase, initCaseInteractions } from "./render-case.js";
import { smoothScroll } from "./smooth-scroll.js";

const appRoot = document.getElementById("app-root");
const teleports = document.getElementById("teleports");

let cleanupCurrentView = null;
let lastScrollY = 0;
let isTransitioning = false;

// ---- Lightbox Popup ----
function ensurePopupDom() {
  let popup = document.getElementById("mosby-popup");
  if (popup) return popup;

  popup = document.createElement("div");
  popup.id = "mosby-popup";
  popup.className = "mosby-popup";
  popup.innerHTML = `
    <div class="mosby-popup__bg" data-close-popup></div>
    <button type="button" class="mosby-popup__close" aria-label="Close popup" data-close-popup>
      ${CLOSE_SVG}
    </button>
    <div class="mosby-popup__main">
      <div class="mosby-popup__view" id="mosby-popup-view"></div>
      <div class="mosby-popup__sidebar" id="mosby-popup-sidebar"></div>
    </div>
  `;
  teleports.appendChild(popup);

  popup.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-popup]")) closePopup();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopup();
  });

  return popup;
}

function openPopup(item) {
  const popup = ensurePopupDom();
  const view = popup.querySelector("#mosby-popup-view");
  const sidebar = popup.querySelector("#mosby-popup-sidebar");

  if (item.kind === "video" && item.embed) {
    const src = toEmbedUrl(item.embed);
    view.innerHTML = `<iframe src="${escapeHtml(src)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  } else if (item.image) {
    view.innerHTML = `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt || "")}">`;
  } else {
    view.innerHTML = "";
  }

  const info = item.popup || {};
  const parts = [];
  if (info.title || item.title) {
    parts.push(`<h3 style="font-size:1.35rem;margin:0;">${escapeHtml(info.title || item.title)}</h3>`);
  }
  if (info.desc) {
    parts.push(`<div class="mosby-popup__sidebar-desc">${info.desc}</div>`);
  }
  if (info.source) {
    parts.push(`<div class="mosby-popup__sidebar-source">Source: ${escapeHtml(info.source)}</div>`);
  }
  if (item.pdfLink) {
    parts.push(
      `<a class="mosby-popup__sidebar-link" href="${escapeHtml(item.pdfLink)}" target="_blank" rel="noopener noreferrer">Open original PDF ↗</a>`
    );
  }

  sidebar.innerHTML = parts.join("");
  sidebar.style.display = parts.length ? "flex" : "none";

  document.body.style.overflow = "hidden";
  smoothScroll.stop();
  requestAnimationFrame(() => popup.classList.add("is-open"));
}

function closePopup() {
  const popup = document.getElementById("mosby-popup");
  if (!popup || !popup.classList.contains("is-open")) return;
  popup.classList.remove("is-open");
  document.body.style.overflow = "";
  smoothScroll.start();
  setTimeout(() => {
    const view = popup.querySelector("#mosby-popup-view");
    if (view && !popup.classList.contains("is-open")) view.innerHTML = "";
  }, 300);
}

// ---- Header Auto-Hide on Smooth Scroll ----
smoothScroll.onScroll((y) => {
  const header = document.getElementById("site-header");
  const subHeader = document.getElementById("case-sub-header");
  const scrollingDown = y > lastScrollY && y > 80;

  if (header) {
    header.classList.toggle("is-hidden", scrollingDown);
  }
  if (subHeader) {
    subHeader.classList.toggle("is-hidden", y < 180);
  }
  lastScrollY = y;
});

// ---- SPA Router with Cinematic Page Transitions ----
function getRoutePath() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function mountRoute(cleanPath, push) {
  if (push && window.location.pathname !== cleanPath) {
    window.history.pushState({}, "", cleanPath);
  }

  if (cleanupCurrentView) {
    cleanupCurrentView();
    cleanupCurrentView = null;
  }

  closePopup();
  smoothScroll.setOverscrollEnabled(false);

  let pageHtml = "";
  let postInit = null;

  if (cleanPath === "/about") {
    document.title = ABOUT_DATA.seo?.title || "About—Mosby’s Files";
    pageHtml = renderAbout(ABOUT_DATA);
    postInit = () => initAboutInteractions(appRoot);
  } else if (cleanPath.startsWith("/cases/")) {
    const slug = cleanPath.replace("/cases/", "").split("/")[0];
    const caseObj = CASES_DATA[slug];
    if (caseObj) {
      document.title = caseObj.seoTitle || `${caseObj.name}—Mosby’s Files`;
      const built = renderCase(caseObj, SITE_CONFIG, CASES_DATA);
      pageHtml = built.html;
      postInit = () =>
        initCaseInteractions(appRoot, built.itemRegistry, openPopup, {
          smoothScroll,
          navigate: renderRoute,
        });
    } else {
      document.title = SITE_CONFIG.seo.title;
      pageHtml = renderHome(SITE_CONFIG, CASES_DATA);
      postInit = () => initHomeInteractions(appRoot);
    }
  } else {
    document.title = SITE_CONFIG.seo.title;
    pageHtml = renderHome(SITE_CONFIG, CASES_DATA);
    postInit = () => initHomeInteractions(appRoot);
  }

  appRoot.innerHTML = `${renderHeader(SITE_CONFIG, cleanPath)}${pageHtml}`;
  smoothScroll.scrollTo(0, true);
  lastScrollY = 0;

  requestAnimationFrame(() => {
    appRoot.classList.remove("is-loading");
    smoothScroll.resize();
  });

  if (postInit) {
    cleanupCurrentView = postInit();
  }
}

function renderRoute(path, push = false, immediate = false) {
  const cleanPath = path.replace(/\/+$/, "") || "/";
  if (isTransitioning) return;

  const currentPage = appRoot.querySelector(".__page");
  if (!immediate && currentPage) {
    isTransitioning = true;
    currentPage.classList.remove("is-entering");
    currentPage.classList.add("is-leaving");
    setTimeout(() => {
      mountRoute(cleanPath, push);
      isTransitioning = false;
    }, 300);
  } else {
    mountRoute(cleanPath, push);
  }
}

// Intercept internal navigation links
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-nav]");
  if (!link) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = link.getAttribute("href");
  if (!href || href.startsWith("http") || href.startsWith("#")) return;
  e.preventDefault();
  if (href.replace(/\/+$/, "") === getRoutePath().replace(/\/+$/, "")) {
    smoothScroll.scrollTo(0, false);
    return;
  }
  renderRoute(href, true);
});

window.addEventListener("popstate", () => {
  renderRoute(getRoutePath(), false);
});

// Re-render case layout on breakpoint cross
let lastWidthBucket = window.innerWidth <= 768 ? "sm" : window.innerWidth <= 1024 ? "md" : "lg";
window.addEventListener("resize", () => {
  const bucket = window.innerWidth <= 768 ? "sm" : window.innerWidth <= 1024 ? "md" : "lg";
  if (bucket !== lastWidthBucket) {
    lastWidthBucket = bucket;
    if (getRoutePath().startsWith("/cases/")) {
      renderRoute(getRoutePath(), false, true);
    }
  }
});

// Boot!
renderRoute(getRoutePath(), false, true);
