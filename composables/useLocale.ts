export type Locale = "en" | "de";

const UI_STRINGS: Record<Locale, Record<string, string>> = {
  en: {
    "nav.about": "About",
    "case.files": "← Files",
    "case.born": "Born:",
    "case.died": "Died:",
    "case.next": "Next",
    "case.keepScrolling": "Keep scrolling for the next page",
    "popup.source": "Source:",
    "popup.openPdf": "Open original PDF ↗",
    "footer.credit": "Crafted with 🤍 by&nbsp;<u>arxenovasocial</u>",
  },
  de: {
    "nav.about": "Über",
    "case.files": "← Akten",
    "case.born": "Geboren:",
    "case.died": "Gestorben:",
    "case.next": "Weiter",
    "case.keepScrolling": "Weiter scrollen für die nächste Seite",
    "popup.source": "Quelle:",
    "popup.openPdf": "Original-PDF öffnen ↗",
    "footer.credit": "Erstellt mit 🤍 von&nbsp;<u>arxenovasocial</u>",
  },
};

const CHAR_SELECTORS = [
  ".section-hero__title .hero-char",
  ".case-hero .case-hero-title .gsap-char",
].join(", ");

const TEXT_SELECTORS = [
  ".the-nav__item",
  ".section-hero__desc",
  ".stack-cover__category span",
  ".stack-cover__desc",
  ".tag.is-visible .tag__middle span",
  ".the-footer__signature p",
  ".page-about__title",
  ".page-about__desc p",
  ".page-about__desc li",
  ".about-gallery__captions p.is-active",
  ".the-sub-header__title",
  ".case-folder-sheet__info p",
  ".case-folder-sheet__desc p",
  ".content-note__title",
  ".content-note__desc p",
  ".content-video__info strong",
  ".content-video__info .rich-text",
  ".content-audio__info",
  ".case-sealed-eyebrow",
  ".case-sealed-title",
  ".case-sealed-desc",
  ".case-sealed-btn",
  ".case-next-folder .case-hero-title",
  ".case-next-widget__name",
  ".case-next-widget__category",
  ".case-next-widget__button span",
  ".case-next-widget__progress-text span",
  ".cipher-access__eyebrow",
  ".cipher-access__counter",
  ".cipher-access__submit",
].join(", ");

function queryAnimTargets() {
  const filterVisible = (el: Element) => !el.closest(".is-blurred-dossier");
  const chars = Array.from(document.querySelectorAll(CHAR_SELECTORS)).filter(filterVisible);
  const texts = Array.from(document.querySelectorAll(TEXT_SELECTORS)).filter(filterVisible);
  return { chars, texts };
}

let activeSwitchSeq = 0;

export function useLocale() {
  const locale = useState<Locale>("mosby-locale", () => "en");
  const deMap = useState<Record<string, string>>("mosby-de-map", () => ({}));
  const isTranslating = useState<boolean>("mosby-translating", () => false);

  async function loadDeTranslations() {
    if (Object.keys(deMap.value).length > 0) return deMap.value;
    try {
      const res = await $fetch<Record<string, string>>("/api/translations");
      deMap.value = res || {};
    } catch {
      deMap.value = {};
    }
    return deMap.value;
  }

  async function ensureTranslated(texts: string[]) {
    const missing = [...new Set(texts.filter((s) => s && s.trim().length > 1 && !deMap.value[s]))];
    if (!missing.length) return;
    isTranslating.value = true;
    try {
      const res = await $fetch<{ translations: Record<string, string> }>("/api/translate", {
        method: "POST",
        body: { texts: missing, target: "de" },
      });
      if (res?.translations) {
        deMap.value = { ...deMap.value, ...res.translations };
      }
    } finally {
      isTranslating.value = false;
    }
  }

  async function setLocale(next: Locale, opts: { animate?: boolean } = {}) {
    const shouldAnimate = opts.animate !== false;
    const isSame = locale.value === next;

    if (import.meta.client) {
      localStorage.setItem("mosby-locale", next);
      document.documentElement.lang = next;
    }

    if (isSame) {
      if (next === "de") await loadDeTranslations();
      return;
    }

    const reducedMotion =
      import.meta.client && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const gsap = import.meta.client ? (useNuxtApp() as any).$gsap : null;

    if (!import.meta.client || !shouldAnimate || reducedMotion || !gsap) {
      if (next === "de") await loadDeTranslations();
      locale.value = next;
      return;
    }

    const mySeq = ++activeSwitchSeq;
    const { chars: outChars, texts: outTexts } = queryAnimTargets();
    const allOut = [...outChars, ...outTexts];

    gsap.killTweensOf(allOut);

    const loadPromise = next === "de" ? loadDeTranslations() : Promise.resolve();

    // Stage 1: Editorial ink dissolve upward
    await Promise.all([
      loadPromise,
      new Promise<void>((resolve) => {
        if (!allOut.length) {
          resolve();
          return;
        }
        const tl = gsap.timeline({ onComplete: () => resolve() });
        if (outChars.length) {
          tl.to(
            outChars,
            {
              yPercent: -108,
              opacity: 0,
              duration: 0.22,
              ease: "power2.in",
              stagger: { amount: 0.07, from: "start" },
            },
            0
          );
        }
        if (outTexts.length) {
          tl.to(
            outTexts,
            {
              opacity: 0,
              y: -6,
              filter: "blur(4px)",
              duration: 0.2,
              ease: "power2.in",
            },
            0
          );
        }
      }),
    ]);

    if (mySeq !== activeSwitchSeq) return;

    // Swap locale while faded out
    locale.value = next;
    await nextTick();
    await new Promise<void>((r) => requestAnimationFrame(() => r()));

    if (mySeq !== activeSwitchSeq) return;

    // Stage 2: Crisp editorial rise & de-blur on freshly rendered translated DOM
    const { chars: inChars, texts: inTexts } = queryAnimTargets();
    gsap.killTweensOf([...inChars, ...inTexts]);

    if (inChars.length) {
      gsap.fromTo(
        inChars,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
          stagger: { amount: 0.16, from: "start" },
          clearProps: "transform,opacity",
        }
      );
    }

    if (inTexts.length) {
      gsap.fromTo(
        inTexts,
        { opacity: 0, y: 10, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.46,
          ease: "power3.out",
          stagger: { amount: 0.18, from: "start" },
          clearProps: "transform,opacity,filter",
        }
      );
    }
  }

  function t(key: string): string {
    return UI_STRINGS[locale.value]?.[key] || UI_STRINGS.en[key] || key;
  }

  function tr(text?: string): string {
    if (!text) return "";
    if (locale.value === "en") return text;
    return deMap.value[text] || text;
  }

  return {
    locale,
    deMap,
    isTranslating,
    setLocale,
    loadDeTranslations,
    ensureTranslated,
    t,
    tr,
  };
}
