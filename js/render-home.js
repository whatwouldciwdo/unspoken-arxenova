// ============================================================================
// HOME PAGE RENDERER & 3D FOLDER STACK INTERACTIONS
// ============================================================================

import { escapeHtml, getTextColorForBg, renderTag, ARROW_DOWN_SVG } from "./helpers.js";

export function renderHome(siteConfig, casesData) {
  const groups = siteConfig.groups || [];
  const totalGroups = groups.length;

  const groupsHtml = groups
    .map((group, groupIdx) => {
      const groupCases = (group.caseSlugs || [])
        .map(slug => casesData[slug])
        .filter(Boolean);
      if (!groupCases.length) return "";

      const firstCase = groupCases[0];
      const coverBg = firstCase.color || group.bgColor || "#1E4BD7";
      const coverText = getTextColorForBg(coverBg, firstCase.theme);
      const revIdx = totalGroups - 1 - groupIdx;
      const isLastGroup = groupIdx === totalGroups - 1;

      const footerHtml = isLastGroup ? renderFooter(siteConfig.footer) : "";

      const pagesHtml = groupCases
        .map((c, pageIdx) => {
          const pageBg = c.color || "#1E4BD7";
          const pageText = getTextColorForBg(pageBg, c.theme);
          const zIdx = -pageIdx;

          const tagsHtml = groupCases
            .map((tabCase, tabIdx) =>
              renderTag({
                label: tabCase.name,
                textColor: pageText,
                bgColor: pageBg,
                visible: tabIdx === pageIdx,
                scopeAttr: "data-v-4f4c0f3b",
              })
            )
            .join("");

          return `
            <a href="/cases/${c.slug}"
               data-nav
               class="stack-page"
               data-group-idx="${groupIdx}"
               data-page-idx="${pageIdx}"
               data-v-a72804d3
               style="--v09801972:${pageText};--v337d1dfc:${pageBg};--v0395c95b:${zIdx};"
               data-v-4f4c0f3b>
              <div class="stack-page__bg" data-v-4f4c0f3b></div>
              <div class="stack-page__header" data-v-4f4c0f3b>${tagsHtml}</div>
              <div class="stack-page__unfold-area" data-v-4f4c0f3b></div>
            </a>
          `;
        })
        .join("");

      return `
        <div class="stack-group"
             data-group-idx="${groupIdx}"
             data-v-db042a42
             style="--v6d06ac9e:${coverText};--v182a34ec:${coverBg};--v6f491356:${groupIdx};--v11568192:${revIdx};"
             data-v-a72804d3>
          <div class="stack-group__inner" data-v-a72804d3>
            <div class="stack-cover" data-group-idx="${groupIdx}" data-v-a72804d3 data-v-6315b3c1>
              <div class="stack-cover__desc caption" data-v-6315b3c1>
                <span class="rich-text" data-v-6315b3c1>${group.descHtml}</span>
              </div>
              <div class="stack-cover__category caption" data-v-6315b3c1>
                <span data-v-6315b3c1>${escapeHtml(group.category)}</span>
                ${ARROW_DOWN_SVG}
              </div>
              ${footerHtml}
            </div>
            ${pagesHtml}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <main class="page-home __page is-entering">
      <section class="section-hero container" id="hero" data-v-c295aa87>
        <div class="section-hero__inner" data-v-c295aa87>
          <h1 class="section-hero__title heading-1" data-v-c295aa87>${escapeHtml(siteConfig.hero.title)}</h1>
          <p class="section-hero__desc par-1" data-v-c295aa87>${siteConfig.hero.descHtml}</p>
        </div>
      </section>
      <div class="page-home__stack container">
        <div class="stack" id="folder-stack" style="--v0a4cad49:${totalGroups};" data-v-db042a42>
          ${groupsHtml}
        </div>
      </div>
    </main>
  `;
}

function renderFooter(footer) {
  const rosesHtml = (footer.windRoses || [])
    .map(
      (r, idx) => `
      <div class="wind-rose${r.hideOnMobile ? " --hide-on-mobile" : ""}" data-v-f982321c data-v-81333f4e>
        <img src="${r.image}" alt="${escapeHtml(r.alt)}" data-wind-rose="${idx}" style="transform:rotate(0deg);" data-v-81333f4e>
      </div>
    `
    )
    .join("");

  return `
    <div class="the-footer" data-v-6315b3c1 data-v-f982321c>
      <div class="the-footer__wind-roses" data-v-f982321c>
        ${rosesHtml}
      </div>
      <div class="the-footer__bottom" data-v-f982321c>
        <img class="the-footer__scale" src="${footer.scaleImage}" alt="Scale" data-v-f982321c>
        <span class="the-footer__year" data-v-f982321c>© ${escapeHtml(footer.year)}</span>
        <a class="the-footer__signature" href="${footer.studioUrl}" target="_blank" rel="noopener noreferrer" data-v-f982321c>
          <span class="rich-text" data-v-f982321c><p>Crafted with 🤍 by&nbsp;<u>tubik studio</u></p></span>
          <img src="${footer.studioLogo}" alt="Tubik Studio" data-v-f982321c>
        </a>
      </div>
    </div>
  `;
}

export function initHomeInteractions(container) {
  const stack = container.querySelector("#folder-stack");
  if (!stack) return () => {};

  const groups = [...stack.querySelectorAll(".stack-group")];
  const pages = [...stack.querySelectorAll(".stack-page")];
  const unfoldAreas = [...stack.querySelectorAll(".stack-page__unfold-area")];
  const lastGroupIdx = groups.length - 1;

  // Keep the bottom footer group unfolded so the architectural ruler & wind roses sit cleanly
  const lastCover = groups[lastGroupIdx]?.querySelector(".stack-cover");
  lastCover?.classList.add("is-unfolded");

  let activeGroup = -1;
  let activePage = -1;
  let unfoldedGroup = -1;

  function applyStackState(gIdx, pIdx, unfoldIdx = -1) {
    activeGroup = gIdx;
    activePage = pIdx;
    unfoldedGroup = unfoldIdx;

    groups.forEach((groupEl, idx) => {
      const coverEl = groupEl.querySelector(".stack-cover");
      const groupPages = [...groupEl.querySelectorAll(".stack-page")];

      if (gIdx === -1) {
        groupEl.classList.remove("is-rotated", "is-unfolded");
        coverEl?.classList.remove("is-rotated", "is-hovered");
        if (idx !== lastGroupIdx) coverEl?.classList.remove("is-unfolded");
        groupPages.forEach(p => p.classList.remove("is-rotated"));
        return;
      }

      // Groups in front of the hovered group tilt forward; if unfolded, they drop down to reveal description
      const isInFront = idx > gIdx;
      const isCurrent = idx === gIdx;
      const shouldUnfold = unfoldIdx !== -1 && idx > unfoldIdx;

      groupEl.classList.toggle("is-rotated", isInFront);
      groupEl.classList.toggle("is-unfolded", shouldUnfold);

      if (coverEl) {
        coverEl.classList.toggle("is-rotated", isInFront || (isCurrent && pIdx >= 0));
        coverEl.classList.toggle("is-hovered", isCurrent);
        if (idx !== lastGroupIdx) {
          coverEl.classList.toggle("is-unfolded", unfoldIdx === idx);
        }
      }

      groupPages.forEach((pEl, pageIdx) => {
        const pageInFront = isInFront || (isCurrent && pIdx > -1 && pageIdx < pIdx);
        pEl.classList.toggle("is-rotated", pageInFront);
      });
    });
  }

  pages.forEach(pageEl => {
    pageEl.addEventListener("mouseenter", () => {
      const gIdx = Number(pageEl.dataset.groupIdx);
      const pIdx = Number(pageEl.dataset.pageIdx);
      applyStackState(gIdx, pIdx, -1);
    });
  });

  unfoldAreas.forEach(area => {
    area.addEventListener("mouseenter", (e) => {
      e.stopPropagation();
      const pageEl = area.closest(".stack-page");
      if (!pageEl) return;
      const gIdx = Number(pageEl.dataset.groupIdx);
      const pIdx = Number(pageEl.dataset.pageIdx);
      applyStackState(gIdx, pIdx, gIdx);
    });
  });

  stack.addEventListener("mouseleave", () => {
    applyStackState(-1, -1, -1);
  });

  // Wind roses track the mouse cursor like architectural compasses (1:1 CVQ6qitU.js)
  const roses = [...container.querySelectorAll(".wind-rose")];
  const onMouseMove = (e) => {
    roses.forEach(roseEl => {
      const img = roseEl.querySelector("img");
      if (!img) return;
      const rect = roseEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90 - 45;
      img.style.transform = `rotate(${angle.toFixed(1)}deg)`;
    });
  };
  window.addEventListener("mousemove", onMouseMove, { passive: true });

  return () => {
    window.removeEventListener("mousemove", onMouseMove);
  };
}
