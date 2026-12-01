// ============================================================================
// CASE DOSSIER RENDERER & INTERACTIONS (ALL 8 ARCHITECTS + 10 BLOCK TYPES)
// ============================================================================

import {
  escapeHtml,
  getTextColorForBg,
  renderTag,
  resolveResponsiveTransform,
  PAPERCLIP_SVG,
  PLAY_CIRCLE_SVG,
  AUDIO_PLAY_SVG,
  AUDIO_PAUSE_SVG,
} from "./helpers.js";

function numUnit(val, unit = "%", fallback = "auto") {
  if (val === "" || val === null || val === undefined) return fallback;
  const s = String(val).trim();
  if (!s) return fallback;
  if (s === "auto" || s === "initial") return s;
  return `${s}${unit}`;
}

function renderPaperclip(clip, scopeAttr = "data-v-f4477a96") {
  const t = resolveResponsiveTransform(clip.transforms) || {};
  const color = clip.color || "#b7b7b7";
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const z = t.zIndex || "initial";
  return `
    <div class="content-paperclip" ${scopeAttr}
         style="--v5d103575:${color};--e130e096:${left};--v67b923e7:${top};--v5de0c82e:auto;--v43455659:auto;--v6a1f30a6:${z};--v0452782c:${rot};"
         data-v-a197f297>
      ${PAPERCLIP_SVG}
    </div>
  `;
}

function renderContentPhoto(item, scopeAttr = "data-v-65d971b8", itemRegistry) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const width = numUnit(t.width, "%", "100%");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const origin = t.transformOrigin || "initial";
  const z = t.zIndex || "0";
  const hasPopup = Boolean(item.popup || item.image);
  const regId = `photo-${item.id || Math.random().toString(36).slice(2)}`;
  itemRegistry.set(regId, {
    kind: "photo",
    image: item.image,
    alt: item.alt,
    popup: item.popup,
  });

  return `
    <div class="content-photo${item.draggable ? " draggable-item" : ""}"
         data-popup-id="${regId}"
         data-has-popup="${hasPopup}"
         ${scopeAttr}
         style="--v7b15e3c9:${left};--v8cb4055a:${top};--v300612cc:auto;--v06a21526:auto;--v2388cfba:${z};--v2f793b78:${width};--v0d8df4b0:${origin};--v09d0a240:${rot};"
         data-v-474a7d3b>
      <img src="${item.image}" alt="${escapeHtml(item.alt)}" loading="lazy" data-v-474a7d3b>
    </div>
  `;
}

function renderContentStack(item, itemRegistry) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const width = numUnit(t.width, "%", "80%");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const origin = t.transformOrigin || "initial";
  const z = t.zIndex || "initial";

  const photosHtml = (item.photos || [])
    .map(p => renderContentPhoto(p, "data-v-0b9a56f3", itemRegistry))
    .join("");
  const clipsHtml = (item.paperclips || [])
    .map(c => renderPaperclip(c, "data-v-0b9a56f3"))
    .join("");

  return `
    <div class="content-stack${item.draggable ? " draggable-item" : ""}"
         data-v-65d971b8
         style="--v277861e5:${left};--c3a56892:${top};--v702b8804:auto;--v1a6a5c89:auto;--v414436d6:${z};--v6f9eb0b0:${width};--v76becd14:${origin};--b3629b48:${rot};"
         data-v-0b9a56f3>
      <div class="content-stack__inner" data-v-0b9a56f3>
        ${photosHtml}
        ${clipsHtml}
      </div>
    </div>
  `;
}

function renderContentNote(item) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const rot = (t.rotation !== "" && t.rotation != null ? t.rotation : item.rotation || "0") + "deg";
  const bg = item.bgColor || "#F5E6B3";
  const textColor = item.textColor === "light" ? "#fff" : "#000";
  const size = item.size || "m";
  const mask = item.mask || "0";
  const marks = item.marks || "0";
  const titleText = item.name ? (item.year ? `${item.name} (${item.year})` : item.name) : "";

  return `
    <div class="content-note-wrapper${item.draggable ? " draggable-item" : ""}"
         data-v-65d971b8
         style="--v07f35456:${textColor};--d8be6b5e:${bg};--v5898e1ab:${rot};"
         data-v-3c094211>
      <div class="--size-${size} --mask-${mask} --marks-${marks} content-note" data-v-3c094211>
        ${titleText ? `<h3 class="content-note__title heading-4 --upp" data-v-3c094211>${escapeHtml(titleText)}</h3>` : ""}
        <span class="rich-text content-note__desc par-2" data-v-3c094211>${item.descHtml || ""}</span>
        <div class="note-overlay" data-v-3c094211></div>
        <div class="note-marks" data-v-3c094211></div>
      </div>
    </div>
  `;
}

function renderContentVideo(item, itemRegistry) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const z = t.zIndex || "initial";
  const regId = `video-${item.id || Math.random().toString(36).slice(2)}`;
  itemRegistry.set(regId, {
    kind: "video",
    embed: item.embed,
    title: item.title,
    popup: item.popup || { desc: item.descHtml, source: "" },
  });

  return `
    <div class="content-video${item.draggable ? " draggable-item" : ""}"
         data-popup-id="${regId}"
         data-v-65d971b8
         style="--v25850f22:${left};--v7130fa4c:${top};--e919933e:auto;--v6ffea2f4:auto;--v224aee5a:${z};--v47987919:${rot};"
         data-v-81f41c7c>
      ${
        item.thumbnail
          ? `<div class="content-video__thumbnail" data-v-81f41c7c><img src="${item.thumbnail}" alt="${escapeHtml(item.title)}" loading="lazy" data-v-81f41c7c></div>`
          : ""
      }
      <div class="content-video__player" data-v-81f41c7c>
        ${PLAY_CIRCLE_SVG}
      </div>
      <div class="content-video__info caption" data-v-81f41c7c>
        ${item.title ? `<strong data-v-81f41c7c>${escapeHtml(item.title)}</strong>` : ""}
        <div class="rich-text" data-v-81f41c7c>${item.descHtml || ""}</div>
        <div class="note-overlay" data-v-81f41c7c></div>
      </div>
    </div>
  `;
}

function renderContentFilmReel(item, itemRegistry) {
  const regId = `reel-${item.id || Math.random().toString(36).slice(2)}`;
  itemRegistry.set(regId, {
    kind: "video",
    embed: item.embed,
    popup: item.popup,
  });

  return `
    <div class="content-film-reel${item.draggable ? " draggable-item" : ""}"
         data-popup-id="${regId}"
         title="Play archival film"
         data-v-65d971b8
         data-v-81295a53>
      <img class="content-film-reel__image" src="/images/avif/film_reel.avif" alt="Film Reel" data-v-81295a53>
      <img class="content-film-reel__shadow" src="/images/avif/film_reel_shadow.avif" alt="" data-v-81295a53>
    </div>
  `;
}

function renderContentPdf(item, itemRegistry) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const width = numUnit(t.width, "%", "75%");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const origin = t.transformOrigin || "center";
  const z = t.zIndex || "initial";
  const regId = `pdf-${item.id || Math.random().toString(36).slice(2)}`;
  itemRegistry.set(regId, {
    kind: "pdf",
    image: item.image,
    pdfLink: item.pdfLink,
    popup: item.popup || { desc: item.desc, source: item.source },
  });

  return `
    <div class="content-pdf${item.draggable ? " draggable-item" : ""}"
         data-popup-id="${regId}"
         data-v-65d971b8
         style="--v2fec9a54:${left};--a6b4ceb4:${top};--v1983092d:auto;--v0829958c:auto;--v22c50f87:${z};--v19c974d7:${width};--v23782b83:${origin};--v2afc22cd:${rot};"
         data-v-23fce06f>
      <img src="${item.image}" alt="${escapeHtml(item.source || "Document")}" loading="lazy" data-v-23fce06f>
    </div>
  `;
}

function renderContentAudio(item) {
  const t = resolveResponsiveTransform(item.transforms) || {};
  const left = numUnit(t.positionX, "%", "auto");
  const top = numUnit(t.positionY, "%", "auto");
  const rot = t.rotation !== "" && t.rotation != null ? `${t.rotation}deg` : "0deg";
  const z = t.zIndex || "initial";
  const bg = item.bgColor || "#79B2EF";
  const textColor = item.textColor === "light" ? "#fff" : "#000";

  // Deterministic pseudo-waveform bars
  const bars = Array.from({ length: 36 }, (_, i) => {
    const h = 25 + Math.round(Math.abs(Math.sin(i * 0.75 + 1.2) * Math.cos(i * 0.35)) * 75);
    return `<span class="audio-player__bar" data-bar-idx="${i}" style="height:${h}%"></span>`;
  }).join("");

  return `
    <div class="content-audio${item.draggable ? " draggable-item" : ""}"
         data-v-65d971b8
         style="--v99cf7e0e:${left};--v164b3a23:${top};--v9f73812c:auto;--v3d8ec69d:auto;--v6468a0ea:${z};--dbfe3120:${rot};--a114a69e:${textColor};--v63ee77ec:${bg};"
         data-v-5f0098f2>
      <div class="content-audio__info" data-v-5f0098f2>
        ${item.title ? `<div class="content-audio__title" data-v-5f0098f2>${escapeHtml(item.title)}</div>` : ""}
        ${item.caption ? `<div class="content-audio__caption" data-v-5f0098f2>${escapeHtml(item.caption)}</div>` : ""}
        ${item.descHtml ? `<div class="content-audio__desc" data-v-5f0098f2>${item.descHtml}</div>` : ""}
      </div>
      <div class="audio-player" data-audio-src="${escapeHtml(item.audioSrc)}" data-v-5f0098f2 data-v-cb9d91d8>
        <button type="button" class="audio-player__button" aria-label="Play audio" data-v-cb9d91d8>
          ${AUDIO_PLAY_SVG}
        </button>
        <div class="audio-player__waves" data-v-cb9d91d8>${bars}</div>
        <span class="audio-player__duration" data-v-cb9d91d8>0:00</span>
      </div>
      <div class="note-overlay" data-v-5f0098f2></div>
    </div>
  `;
}

function renderContentRuler() {
  return `
    <div class="content-ruler" data-v-65d971b8 data-v-fe309eb4>
      <img class="content-ruler__image" src="/images/avif/ruler.avif" alt="Ruler" data-v-fe309eb4>
    </div>
  `;
}

function renderScrapbookChild(item, itemRegistry) {
  switch (item.type) {
    case "content-note":
      return renderContentNote(item);
    case "content-photo":
      return renderContentPhoto(item, "data-v-65d971b8", itemRegistry);
    case "content-stack":
      return renderContentStack(item, itemRegistry);
    case "content-video":
      return renderContentVideo(item, itemRegistry);
    case "content-film-reel":
      return renderContentFilmReel(item, itemRegistry);
    case "content-pdf":
      return renderContentPdf(item, itemRegistry);
    case "content-audio":
      return renderContentAudio(item);
    case "content-ruler":
      return renderContentRuler();
    case "content-paperclip":
      return renderPaperclip(item, "data-v-65d971b8");
    default:
      return "";
  }
}

export function renderCase(caseObj, siteConfig, casesData) {
  const itemRegistry = new Map();

  // Find which group this case belongs to
  const group =
    (siteConfig.groups || []).find(g => g.caseSlugs.includes(caseObj.slug)) ||
    siteConfig.groups[0];
  const groupCases = (group?.caseSlugs || [])
    .map(s => casesData[s])
    .filter(Boolean);
  const firstCase = groupCases[0] || caseObj;

  // Compute prev/next across all cases
  const allSlugs = (siteConfig.groups || []).flatMap(g => g.caseSlugs);
  const curIdx = allSlugs.indexOf(caseObj.slug);
  const prevSlug = curIdx > 0 ? allSlugs[curIdx - 1] : allSlugs[allSlugs.length - 1];
  const nextSlug = curIdx < allSlugs.length - 1 ? allSlugs[curIdx + 1] : allSlugs[0];
  const nextCase = casesData[nextSlug] || caseObj;
  const nextGroup = (siteConfig.groups || []).find(g => g.caseSlugs.includes(nextCase.slug));
  const nextCategory = nextGroup?.category || "";
  const nextBg = nextCase.color || "#D71E1E";
  const nextText = getTextColorForBg(nextBg, nextCase.theme);

  // Split title into staggered characters for 1:1 entrance animation
  let charIdx = 0;
  const splitHeroTitle = escapeHtml(caseObj.name)
    .split(" ")
    .map(word => {
      const letters = [...word]
        .map(ch => `<span class="char" style="--char-delay:${charIdx++ * 25}ms">${ch}</span>`)
        .join("");
      return `<span style="display:inline-block;white-space:nowrap;">${letters}</span>`;
    })
    .join(" ");

  // Side folder tabs (for switching between architects in the same group)
  const folderTagsHtml = groupCases
    .map((tabCase, tabIdx) => {
      const isCurrent = tabCase.slug === caseObj.slug;
      const bg = tabCase.color || "#1E4BD7";
      const text = getTextColorForBg(bg, tabCase.theme);

      const itemsHtml = groupCases
        .map((slotCase, slotIdx) => {
          const isActiveLink = slotCase.slug === caseObj.slug;
          return `
            <a href="/cases/${slotCase.slug}"
               data-nav
               class="case-folder-tags__item${isActiveLink ? " router-link-active router-link-exact-active" : ""}"
               data-v-1d270748>
              ${renderTag({
                label: slotCase.name,
                textColor: text,
                bgColor: bg,
                visible: slotIdx === tabIdx,
                scopeAttr: "data-v-1d270748",
              })}
            </a>
          `;
        })
        .join("");

      return `
        <div class="${isCurrent ? "--active " : ""}case-folder-tags__page"
             style="--bg-color:${bg};"
             data-v-1d270748>
          ${itemsHtml}
        </div>
      `;
    })
    .join("");

  // Bio sheet
  const sheet = caseObj.sheet || {};
  const sheetClips = (sheet.paperclips || [])
    .map(c => renderPaperclip(c, "data-v-f4477a96"))
    .join("");

  // Scrapbook items (store raw posX / posY so ResizeObserver computes exact 1:1 offset)
  const scrapbookHtml = (caseObj.scrapbook || [])
    .map(sb => {
      const t = resolveResponsiveTransform(sb.transforms) || {};
      const posX = t.positionX !== "" && t.positionX != null ? parseFloat(t.positionX) : 0;
      const posY = t.positionY !== "" && t.positionY != null ? parseFloat(t.positionY) : 0;
      const left = `calc(${posX * 1.1}% - 0px)`;
      const top = `calc(${posY}% - 0px)`;
      const mt = t.marginTop !== "" && t.marginTop != null ? `${t.marginTop}%` : "0px";
      const mb = t.marginBottom !== "" && t.marginBottom != null ? `${t.marginBottom}%` : "0px";
      const isRuler = (sb.items || []).some(i => i.type === "content-ruler");
      const childrenHtml = (sb.items || [])
        .map(child => renderScrapbookChild(child, itemRegistry))
        .join("");

      return `
        <div class="scrapbook-item${isRuler ? " scrapbook-item--ruler" : ""}${sb.draggable ? " draggable-item" : ""}"
             data-pos-x="${posX}"
             data-pos-y="${posY}"
             data-v-8998ab40
             style="--v706c7a7e:${left};--v37fe5f5b:${top};--v62ad3e4d:${mt};--v005d4b9a:${mb};"
             data-v-65d971b8>
          <div class="scrapbook-item__inner" data-v-65d971b8>
            ${childrenHtml}
          </div>
        </div>
      `;
    })
    .join("");

  const ARROW_RIGHT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="iconify iconify--mdi" width="1.15em" height="1.15em" viewBox="0 0 24 24" data-v-6b97b7b7><path fill="currentColor" d="M4 11v2h12l-5.5 5.5l1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5L16 11z"/></svg>`;

  const html = `
    <main class="page-case __page is-entering --theme-${caseObj.theme || "dark"}" data-next-slug="${nextCase.slug}" data-v-26cc3512>
      <header class="the-sub-header is-hidden" id="case-sub-header" data-v-26cc3512 data-v-20d2d4d9>
        <div class="the-sub-header__content container" data-v-20d2d4d9>
          <a href="/" data-nav class="the-sub-header__back" data-v-20d2d4d9>← Files</a>
          <a class="the-sub-header__title logo" href="#hero" data-v-20d2d4d9>${escapeHtml(caseObj.name)}</a>
          <div class="the-sub-header__controls" data-v-20d2d4d9>
            <a href="/cases/${prevSlug}" data-nav title="Previous architect" style="color:#fff;text-decoration:none;opacity:.75;font-size:1.1rem;" data-v-20d2d4d9>←</a>
            <a href="/cases/${nextSlug}" data-nav title="Next architect" style="color:#fff;text-decoration:none;opacity:.75;font-size:1.1rem;" data-v-20d2d4d9>→</a>
          </div>
        </div>
      </header>

      <div class="page-case__content" id="case-page-content" data-v-26cc3512>
        <section class="case-hero container" id="hero" data-v-26cc3512 data-v-8048d5e7>
          <h1 class="case-hero-title heading-1" data-v-8048d5e7 data-v-965558e3>${splitHeroTitle}</h1>
        </section>

        <section class="case-content container" data-v-26cc3512 data-v-b555b524>
          <div class="case-content__draggable-bounds" data-v-b555b524></div>
          <div class="case-content__inner" data-v-b555b524>
            <div class="case-folder"
                 data-v-26cc3512
                 style="--d3768224:${caseObj.color};--v4a91e948:${firstCase.color};"
                 data-v-a4205e7e>
              <div class="case-folder__inner" data-v-a4205e7e>
                <div class="case-folder-tags" data-v-a4205e7e data-v-1d270748>
                  ${folderTagsHtml}
                </div>

                <div class="case-folder-sheet-wrapper" data-v-a4205e7e data-v-f4477a96>
                  <div class="case-folder-sheet" data-v-f4477a96>
                    <div class="case-folder-sheet__inner" data-v-f4477a96>
                      <div class="case-folder-sheet__left" data-v-f4477a96>
                        <div class="case-folder-sheet__photo" data-v-f4477a96>
                          ${sheet.photo ? `<img src="${sheet.photo}" alt="${escapeHtml(caseObj.name)}" data-v-f4477a96>` : ""}
                          ${sheetClips}
                        </div>
                        <div class="case-folder-sheet__info-wrapper" data-v-f4477a96>
                          ${
                            sheet.born
                              ? `<div class="case-folder-sheet__info" data-v-f4477a96><p data-v-f4477a96>Born:</p><p data-v-f4477a96>${escapeHtml(sheet.born)}</p></div>`
                              : ""
                          }
                          ${
                            sheet.died
                              ? `<div class="case-folder-sheet__info" data-v-f4477a96><p data-v-f4477a96>Died:</p><p data-v-f4477a96>${escapeHtml(sheet.died)}</p></div>`
                              : ""
                          }
                        </div>
                      </div>
                      <div class="case-folder-sheet__right" data-v-f4477a96>
                        <span class="rich-text case-folder-sheet__desc" data-v-f4477a96>
                          ${sheet.descHtml || ""}
                        </span>
                      </div>
                    </div>
                    <div class="case-folder-sheet__clip" data-v-f4477a96>
                      <span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span><span data-v-f4477a96></span>
                    </div>
                    <div class="case-folder-sheet__overlay" data-v-f4477a96></div>
                    <div class="case-folder-sheet__marks" data-v-f4477a96></div>
                  </div>
                </div>

                <div class="case-folder-scrapbook"
                     data-v-a4205e7e
                     style="--v67c6d980:${caseObj.bottomOffsetLg || 30}rem;--v67c6d8bd:${caseObj.bottomOffsetMd || 30}rem;--v67c6d8a1:${caseObj.bottomOffsetSm || 30}rem;"
                     data-v-8998ab40>
                  ${scrapbookHtml}
                </div>
              </div>

              <div class="case-folder__cover" data-v-a4205e7e>
                <div class="case-folder__cover__front" data-v-a4205e7e>
                  <div class="case-folder__cover__front__overlay" data-v-a4205e7e></div>
                  <div class="case-folder__cover__front__shadow" data-v-a4205e7e></div>
                </div>
                <div class="case-folder__cover__back" data-v-a4205e7e>
                  <div class="case-folder__cover__back__overlay" data-v-a4205e7e></div>
                </div>
                <div class="case-folder__cover__shadow" data-v-a4205e7e></div>
              </div>
            </div>
          </div>
        </section>

        <a href="/cases/${nextCase.slug}"
           data-nav
           class="case-next-folder container"
           style="--v61f0c407:${nextText};--v640111c2:${nextBg};"
           data-v-26cc3512
           data-v-dc037976>
          <div class="case-next-folder__inner" data-v-dc037976>
            <h2 class="case-hero-title heading-2" data-v-dc037976 data-v-965558e3>${escapeHtml(nextCase.name)}</h2>
          </div>
        </a>
      </div>

      <a href="/cases/${nextCase.slug}"
         data-nav
         id="case-next-widget"
         class="case-next-widget is-disabled"
         style="--v4734f9b6:${nextText};--v090e97b1:${nextBg};--v62f35012:-100%;"
         data-v-26cc3512
         data-v-6b97b7b7>
        <div class="case-next-widget__info" data-v-6b97b7b7>
          <div class="case-next-widget__info__inner" data-v-6b97b7b7>
            <div class="case-next-widget__name" data-v-6b97b7b7>${escapeHtml(nextCase.name)}</div>
            <div class="case-next-widget__category" data-v-6b97b7b7>${escapeHtml(nextCategory)}</div>
          </div>
        </div>
        <div class="case-next-widget__action" data-v-6b97b7b7>
          <div class="case-next-widget__action__inner" data-v-6b97b7b7>
            <div class="case-next-widget__progress-text" data-v-6b97b7b7>
              <span data-v-6b97b7b7>Keep scrolling for the next page</span>
            </div>
            <div class="case-next-widget__button" data-v-6b97b7b7>
              <span data-v-6b97b7b7>Next</span>
              ${ARROW_RIGHT_SVG}
            </div>
          </div>
          <div class="case-next-widget__action__progress" data-v-6b97b7b7></div>
        </div>
      </a>
    </main>
  `;

  return { html, itemRegistry };
}

export function initCaseInteractions(container, itemRegistry, openPopup, { smoothScroll, navigate } = {}) {
  const cleanups = [];
  let topZ = 50;

  // 0. Exact ScrapbookItem positioning (1:1 A27gjFwd.js formula)
  const sbItems = [...container.querySelectorAll(".scrapbook-item")];
  const updateScrapbookPositions = () => {
    sbItems.forEach(el => {
      const px = parseFloat(el.dataset.posX || "0");
      const py = parseFloat(el.dataset.posY || "0");
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      el.style.setProperty("--v706c7a7e", `calc(${px * 1.1}% - ${(w * (px / 100)).toFixed(2)}px)`);
      el.style.setProperty("--v37fe5f5b", `calc(${py}% - ${(h * (py / 100)).toFixed(2)}px)`);
    });
  };
  updateScrapbookPositions();
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(updateScrapbookPositions);
    sbItems.forEach(el => ro.observe(el));
    cleanups.push(() => ro.disconnect());
  }

  // 0b. Scroll parallax on scrapbook children (1:1 DuhkIXXy.js)
  const parallaxItems = [];
  sbItems.forEach(sb => {
    const inner = sb.querySelector(".scrapbook-item__inner");
    if (!inner) return;
    [...inner.children].forEach((child, idx) => {
      if (idx > 0) parallaxItems.push({ el: child, idx });
    });
  });

  const updateParallax = () => {
    if (window.innerWidth < 1024) return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    parallaxItems.forEach(({ el, idx }) => {
      if (el.classList.contains("is-dragging")) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const travel = vw * 0.02 * idx;
      el.style.marginTop = `${(progress * travel).toFixed(1)}px`;
    });
  };

  // 0c. CaseNextWidget visibility & Overscroll auto-advance (1:1 DhJT0uft.js)
  const nextWidget = container.querySelector("#case-next-widget");
  const pageContent = container.querySelector("#case-page-content");
  const pageCase = container.querySelector(".page-case");
  const nextSlug = pageCase?.dataset.nextSlug;
  let hasTriggeredNext = false;

  if (smoothScroll) {
    smoothScroll.setOverscrollEnabled(true);
    const unsubScroll = smoothScroll.onScroll((y) => {
      if (nextWidget) {
        nextWidget.classList.toggle("is-disabled", y <= 300);
      }
      updateParallax();
    });
    const unsubOver = smoothScroll.onOverscroll(({ progress, active }) => {
      if (!nextWidget || hasTriggeredNext) return;
      nextWidget.classList.toggle("is-overscroll", active);
      nextWidget.style.setProperty("--v62f35012", `${(-100 + 100 * progress).toFixed(2)}%`);
      if (pageContent) {
        pageContent.style.transform = active ? `translateY(${(-5 * progress).toFixed(2)}vh)` : "";
      }
      if (progress >= 1 && nextSlug && navigate) {
        hasTriggeredNext = true;
        smoothScroll.setOverscrollEnabled(false);
        setTimeout(() => navigate(`/cases/${nextSlug}`, true), 300);
      }
    });
    cleanups.push(() => {
      smoothScroll.setOverscrollEnabled(false);
      unsubScroll();
      unsubOver();
    });
  }

  // 1. Sub-header title smooth scroll to top
  const subTitle = container.querySelector(".the-sub-header__title");
  if (subTitle) {
    const onTop = (e) => {
      e.preventDefault();
      if (smoothScroll) smoothScroll.scrollTo(0, false);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    subTitle.addEventListener("click", onTop);
    cleanups.push(() => subTitle.removeEventListener("click", onTop));
  }

  // 2. Draggable scrapbook items (mouse & touch)
  const draggables = [...container.querySelectorAll(".draggable-item")];
  draggables.forEach(el => {
    let startX = 0;
    let startY = 0;
    let curX = 0;
    let curY = 0;
    let dragging = false;
    let moved = false;

    const onDown = (e) => {
      if (e.target.closest("button, a, audio, .audio-player")) return;
      dragging = true;
      moved = false;
      startX = e.clientX - curX;
      startY = e.clientY - curY;
      el.classList.add("is-dragging");
      el.style.zIndex = String(++topZ);
      el.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e) => {
      if (!dragging) return;
      const nx = e.clientX - startX;
      const ny = e.clientY - startY;
      if (Math.hypot(nx - curX, ny - curY) > 4) moved = true;
      curX = nx;
      curY = ny;
      el.style.translate = `${curX}px ${curY}px`;
    };

    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");
      el.releasePointerCapture?.(e.pointerId);
      if (moved) {
        el.dataset.justDragged = "1";
        setTimeout(() => delete el.dataset.justDragged, 120);
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    cleanups.push(() => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    });
  });

  // 3. Popup lightbox triggers (photos, videos, film reels, PDFs)
  const popupTriggers = [...container.querySelectorAll("[data-popup-id]")];
  popupTriggers.forEach(el => {
    const onClick = (e) => {
      if (el.dataset.justDragged || el.closest("[data-just-dragged]")) return;
      e.stopPropagation();
      const data = itemRegistry.get(el.dataset.popupId);
      if (data) openPopup(data);
    };
    el.addEventListener("click", onClick);
    cleanups.push(() => el.removeEventListener("click", onClick));
  });

  // 4. Interactive HTML5 Audio Players
  const players = [...container.querySelectorAll(".audio-player")];
  const audioInstances = [];
  players.forEach(playerEl => {
    const src = playerEl.dataset.audioSrc;
    if (!src) return;
    const btn = playerEl.querySelector(".audio-player__button");
    const waves = playerEl.querySelector(".audio-player__waves");
    const bars = [...playerEl.querySelectorAll(".audio-player__bar")];
    const durEl = playerEl.querySelector(".audio-player__duration");

    const audio = new Audio(src);
    audioInstances.push(audio);

    const fmt = (sec) => {
      if (!isFinite(sec)) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    };

    audio.addEventListener("loadedmetadata", () => {
      if (durEl) durEl.textContent = fmt(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      const pct = audio.duration ? audio.currentTime / audio.duration : 0;
      const activeCount = Math.round(pct * bars.length);
      bars.forEach((b, i) => b.classList.toggle("is-played", i < activeCount));
      if (durEl) durEl.textContent = fmt(audio.currentTime);
    });

    audio.addEventListener("ended", () => {
      if (btn) btn.innerHTML = AUDIO_PLAY_SVG;
    });

    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.paused) {
        audioInstances.forEach(a => {
          if (a !== audio) a.pause();
        });
        audio.play().catch(() => {});
        btn.innerHTML = AUDIO_PAUSE_SVG;
      } else {
        audio.pause();
        btn.innerHTML = AUDIO_PLAY_SVG;
      }
    });

    waves?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!audio.duration) return;
      const rect = waves.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });
  });

  cleanups.push(() => {
    audioInstances.forEach(a => {
      a.pause();
      a.src = "";
    });
  });

  return () => cleanups.forEach(fn => fn());
}
