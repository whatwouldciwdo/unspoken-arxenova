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

  async function setLocale(next: Locale) {
    locale.value = next;
    if (import.meta.client) {
      localStorage.setItem("mosby-locale", next);
      document.documentElement.lang = next;
    }
    if (next === "de") {
      await loadDeTranslations();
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
