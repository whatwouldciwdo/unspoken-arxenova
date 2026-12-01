// ============================================================================
// ABOUT PAGE RENDERER & INTERACTIVE GALLERY (EXACT 1:1 MARKUP)
// ============================================================================

import { escapeHtml, CLOSE_SVG } from "./helpers.js";
import { ABOUT_SIGNATURE_HTML } from "./svg-assets.js";

function stripOuterParagraph(html = "") {
  return html.replace(/^<p>/i, "").replace(/<\/p>$/i, "").trim();
}

export function renderAbout(aboutData) {
  const gallery = aboutData.gallery || [];

  const imagesHtml = gallery
    .map(
      (item, idx) => `
      <img src="${item.image}"
           alt="${escapeHtml(item.alt)}"
           data-gallery-idx="${idx}"
           data-v-1db14a0f>
    `
    )
    .join("");

  const captionsHtml = gallery
    .map(
      (item, idx) => `
      <p class="${idx === 0 ? "is-active" : ""}" data-caption-idx="${idx}" data-v-1db14a0f>${stripOuterParagraph(item.captionHtml)}</p>
    `
    )
    .join("");

  return `
    <main class="page-about __page is-entering">
      <div class="page-about__inner">
        <div class="page-about__content">
          <div class="page-about__left">
            <h1 class="page-about__title">${escapeHtml(aboutData.title)}</h1>
            <div class="page-about__gallery">
              <div class="about-gallery" id="about-gallery" data-v-1db14a0f>
                <div class="about-gallery__inner" data-v-1db14a0f>
                  <div class="about-gallery__images" data-v-1db14a0f>
                    ${imagesHtml}
                  </div>
                </div>
                <div class="about-gallery__captions" data-v-1db14a0f>
                  ${captionsHtml}
                </div>
              </div>
            </div>
          </div>
          <div class="page-about__right">
            <div class="page-about__desc">
              <span class="rich-text">${aboutData.descHtml}</span>
            </div>
            <div class="page-about__signature">
              ${ABOUT_SIGNATURE_HTML}
            </div>
          </div>
        </div>
        <div class="page-about__bg"></div>
      </div>
      <div class="page-about__close">
        <a href="/" data-nav class="close-button" aria-label="Back to Home" data-v-d7ef9e52>
          ${CLOSE_SVG}
        </a>
      </div>
    </main>
  `;
}

export function initAboutInteractions(container) {
  const gallery = container.querySelector("#about-gallery");
  if (!gallery) return () => {};

  const imgs = [...gallery.querySelectorAll(".about-gallery__images img")];
  const captions = [...gallery.querySelectorAll(".about-gallery__captions > p")];
  if (!imgs.length) return () => {};

  let current = 0;

  function showSlide(nextIdx) {
    current = (nextIdx + imgs.length) % imgs.length;
    imgs.forEach((img, i) => {
      const isActive = i === current;
      img.style.opacity = isActive ? "1" : "0";
      img.style.zIndex = isActive ? "2" : "1";
    });
    captions.forEach((cap, i) => {
      cap.classList.toggle("is-active", i === current);
    });
  }

  showSlide(0);

  const imgBox = gallery.querySelector(".about-gallery__images");
  const onClick = () => showSlide(current + 1);
  imgBox?.addEventListener("click", onClick);

  const timer = setInterval(() => showSlide(current + 1), 4500);

  return () => {
    clearInterval(timer);
    imgBox?.removeEventListener("click", onClick);
  };
}
