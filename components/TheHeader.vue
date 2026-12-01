<template>
  <header class="the-header" :class="{ 'is-hidden': shouldHideHeader }" data-v-a5248def>
    <div class="the-header__content container" data-v-a5248def>
      <div class="the-header__logo" data-v-a5248def>
        <a
          href="/"
          aria-label="Home"
          class="the-header__logo-text"
          data-v-a5248def
          @click.prevent="navigateWithTransition('/')"
        >
          {{ logoText }}
        </a>
      </div>
      <nav class="the-nav" data-v-a5248def data-v-ef15606b>
        <div class="lang-switcher" role="group" aria-label="Language switcher">
          <button
            type="button"
            class="lang-switcher__btn"
            :class="{ 'is-active': locale === 'en' }"
            @click="switchLang('en')"
          >
            EN
          </button>
          <span class="lang-switcher__sep">/</span>
          <button
            type="button"
            class="lang-switcher__btn"
            :class="{ 'is-active': locale === 'de' }"
            @click="switchLang('de')"
          >
            DE
          </button>
        </div>
        <a
          v-for="item in navItems"
          :key="item.url"
          :href="item.url"
          class="the-nav__item"
          :class="{ 'router-link-exact-active': route.path === item.url }"
          data-v-ef15606b
          data-v-300b7ff9
          @click.prevent="navigateWithTransition(item.url)"
        >
          {{ item.url === '/about' ? t('nav.about') : tr(item.text) }}
        </a>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { MOSBY_LOGO_SVG } from "~/utils/mosbyHelpers";

const route = useRoute();
const router = useRouter();
const { data } = useSiteData();
const { locale, setLocale, ensureTranslated, t, tr } = useLocale();
const transitionMode = useTransitionMode();
const aboutReturn = useAboutReturnState();
const logoText = computed(() => data.value?.siteConfig?.logoText || "DZUL'S FILE");
const navItems = computed(() => data.value?.siteConfig?.nav || [{ text: "About", url: "/about" }]);

async function switchLang(lang: "en" | "de") {
  await setLocale(lang);
  if (lang === "de" && data.value) {
    // Auto-translate any newly added content from /admin not yet in cache
    const d = data.value;
    const extra: string[] = [];
    if (d.siteConfig?.hero?.title) extra.push(d.siteConfig.hero.title);
    if (d.siteConfig?.hero?.descHtml) extra.push(d.siteConfig.hero.descHtml);
    (d.siteConfig?.groups || []).forEach((g: any) => {
      if (g.category) extra.push(g.category);
      if (g.descHtml) extra.push(g.descHtml);
    });
    if (d.aboutData?.title) extra.push(d.aboutData.title);
    if (d.aboutData?.descHtml) extra.push(d.aboutData.descHtml);
    Object.values(d.casesData || {}).forEach((c: any) => {
      if (c.sheet?.descHtml) extra.push(c.sheet.descHtml);
    });
    ensureTranslated(extra);
  }
}

const isHidden = ref(false);
const isMobile = ref(false);
let lastY = 0;
let isNavigating = false;

const shouldHideHeader = computed(() => {
  if (route.path === "/about" && isMobile.value) return true;
  return isHidden.value;
});

function navigateWithTransition(targetUrl: string) {
  if (isNavigating) return;
  const { $gsap, $lenis } = useNuxtApp() as any;

  if (route.path === targetUrl) {
    $lenis?.scrollTo?.(0, { force: true });
    return;
  }

  if (!$gsap) {
    router.push(targetUrl);
    return;
  }

  // 1:1 Home -> About leave animation (mat in DwAQhwlc.js)
  if (route.path === "/" && targetUrl === "/about") {
    isNavigating = true;
    aboutReturn.value = { path: "/", scrollY: 0 };
    $lenis?.stop?.();
    $gsap.set(".stack", { transformOrigin: "top", pointerEvents: "none" });
    const tl = $gsap.timeline({
      defaults: { duration: 0.75, ease: "power3.inOut" },
      onComplete: () => {
        isNavigating = false;
        router.push(targetUrl);
      },
    });
    tl.to([".section-hero__title", ".section-hero__desc"], { y: "-50vh", stagger: 0.1 }, 0);
    tl.to(".stack", { yPercent: 60, scale: 1.75 }, 0);
    return;
  }

  // 1:1 Case -> About leave animation (aat in DwAQhwlc.js: duration 1s, sheet/scrapbook 0.9s)
  if (route.path.startsWith("/cases/") && targetUrl === "/about") {
    isNavigating = true;
    aboutReturn.value = { path: route.fullPath, scrollY: $lenis?.scroll ?? window.scrollY };
    $lenis?.stop?.();
    const tl = $gsap.timeline({
      defaults: { duration: 1, ease: "power3.inOut" },
      onComplete: () => {
        isNavigating = false;
        router.push(targetUrl);
      },
    });
    tl.to(".page-case__content", { x: "-100vw" }, 0);
    tl.to(".case-folder-sheet", { x: "-10vw", duration: 0.9 }, 0);
    tl.to(".scrapbook-item", { x: "-100vw", duration: 0.9 }, 0);
    return;
  }

  // 1:1 Case -> Home leave animation (folder-close / Rct GSAP Flip -90deg rotation!)
  if (route.path.startsWith("/cases/") && targetUrl === "/") {
    isNavigating = true;
    const slug = route.path.replace("/cases/", "").split("/")[0];
    const groups = data.value?.siteConfig?.groups || [];
    const gIdx = Math.max(0, groups.findIndex((g: any) => g.caseSlugs?.includes(slug)));
    runFolderCloseToHome(gIdx, () => {
      isNavigating = false;
      router.push(targetUrl);
    });
    return;
  }

  // 1:1 About -> Home leave animation (WR in DwAQhwlc.js: duration 0.75s)
  if (route.path === "/about" && targetUrl === "/") {
    isNavigating = true;
    $lenis?.stop?.();
    const tl = $gsap.timeline({
      defaults: { duration: 0.75, ease: "power3.out" },
      onComplete: () => {
        isNavigating = false;
        router.push(targetUrl);
      },
    });
    tl.to(".page-about__inner", { y: "60vh", opacity: 0 }, 0);
    tl.to(".page-about__close", { y: "60vh", opacity: 0 }, 0);
    tl.to(".about-gallery", { y: "-60vh" }, 0);
    tl.to(".about-gallery__inner", { yPercent: 100 }, 0);
    tl.to(".about-gallery__images", { yPercent: -100 }, 0);
    tl.to([".page-about__title", ".page-about__desc"], { opacity: 0, duration: 0.3 }, 0);
    return;
  }

  router.push(targetUrl);
}

onMounted(() => {
  const checkMobile = () => {
    isMobile.value = window.innerWidth <= 1024;
  };
  checkMobile();
  window.addEventListener("resize", checkMobile);

  const { $lenis } = useNuxtApp() as any;
  const onScroll = ({ scroll, limit, direction }: { scroll: number; limit: number; direction: number }) => {
    if (route.path === "/about") {
      // On About: always hidden on mobile; on desktop only visible at very top (does not reappear on scroll up mid-page)
      isHidden.value = isMobile.value || scroll > 20;
      lastY = scroll;
      return;
    }

    if (limit > 0 && scroll >= limit - 4) {
      isHidden.value = true;
      lastY = scroll;
      return;
    }

    if (route.path.startsWith("/cases/")) {
      const goingDown = direction === 1 || scroll > lastY;
      isHidden.value = goingDown && scroll > 300;
    } else {
      isHidden.value = false;
    }
    lastY = scroll;
  };

  $lenis?.on?.("scroll", onScroll);
  watch(
    () => route.path,
    () => {
      isHidden.value = route.path === "/about" && isMobile.value;
      lastY = 0;
    }
  );

  onBeforeUnmount(() => {
    window.removeEventListener("resize", checkMobile);
    $lenis?.off?.("scroll", onScroll);
  });
});
</script>
