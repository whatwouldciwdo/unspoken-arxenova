<template>
  <main class="page-about __page" :style="hideBeforeAnim ? { opacity: 0 } : undefined">
    <div class="page-about__inner">
      <div class="page-about__content">
        <div class="page-about__left">
          <h1 class="page-about__title">{{ localizedAboutTitle }}</h1>
          <div class="page-about__gallery">
            <div class="about-gallery" data-v-1db14a0f>
              <div class="about-gallery__inner" data-v-1db14a0f>
                <div class="about-gallery__images" data-v-1db14a0f @click="nextSlide">
                  <img
                    v-for="(item, idx) in gallery"
                    :key="item.id || idx"
                    :src="item.image"
                    :alt="item.alt || ''"
                    :style="{ opacity: idx === activeIdx ? 1 : 0, zIndex: idx === activeIdx ? 2 : 1 }"
                    data-v-1db14a0f
                  />
                </div>
              </div>
              <div class="about-gallery__captions" data-v-1db14a0f>
                <p
                  v-for="(item, idx) in gallery"
                  :key="item.id || idx"
                  :class="{ 'is-active': idx === activeIdx }"
                  data-v-1db14a0f
                  v-html="stripOuterP(localizedCaption(item))"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="page-about__right">
          <div class="page-about__lang" role="group" aria-label="Language switcher">
            <button
              type="button"
              class="page-about__lang-btn"
              :class="{ 'is-active': locale === 'en' }"
              @click="switchAboutLang('en')"
            >
              EN
            </button>
            <span class="page-about__lang-sep">/</span>
            <button
              type="button"
              class="page-about__lang-btn"
              :class="{ 'is-active': locale === 'de' }"
              @click="switchAboutLang('de')"
            >
              DE
            </button>
          </div>
          <div class="page-about__desc">
            <span class="rich-text" v-html="localizedAboutDesc" />
          </div>
          <div ref="sigWrapRef" class="page-about__signature">
            <svg
              class="muciw-signature"
              viewBox="0 0 420 135"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Muciw signature"
            >
              <path
                class="sig-stroke sig-main"
                d="M 28 96 C 34 62, 46 22, 54 18 C 58 16, 56 68, 60 72 C 66 76, 86 20, 96 18 C 103 17, 94 86, 104 90 C 114 94, 128 56, 132 52 C 130 74, 132 90, 142 90 C 152 90, 164 62, 168 54 C 166 76, 170 90, 182 88 C 194 86, 204 54, 218 52 C 225 51, 228 56, 224 60 C 214 54, 198 62, 198 78 C 198 92, 214 92, 228 80 C 238 71, 246 58, 248 54 C 245 74, 248 89, 258 88 C 268 87, 278 62, 284 54 C 281 75, 285 89, 296 88 C 306 87, 316 64, 322 56 C 320 76, 326 90, 338 86 C 350 82, 362 60, 360 48 C 358 40, 348 48, 356 56 C 366 64, 386 56, 398 46"
                stroke="#191919"
                stroke-width="3.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                class="sig-stroke sig-dot"
                d="M 252 34 C 254 31, 257 32, 255 36"
                stroke="#191919"
                stroke-width="4.2"
                stroke-linecap="round"
              />
              <path
                class="sig-stroke sig-flourish"
                d="M 52 112 C 138 100, 265 96, 382 104 C 352 110, 290 116, 246 120"
                stroke="#191919"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <p>
              <span>Dzulfikar Adam Sangaji,</span> IT Infrastructure &amp; Web Developer of
              <a href="https://arxenovasocial.com" target="_blank" rel="noopener noreferrer">Arxenova-Social</a>
            </p>
          </div>
        </div>
      </div>
      <div class="page-about__bg" />
    </div>

    <div class="page-about__close">
      <button type="button" class="close-button" aria-label="Back to Home" data-v-d7ef9e52 @click="closeAbout">
        <svg xmlns="http://www.w3.org/2000/svg" width="1.5rem" height="1.5rem" viewBox="0 0 24 24" data-v-d7ef9e52>
          <path fill="currentColor" d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z" />
        </svg>
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ABOUT_SIGNATURE_HTML } from "~/utils/mosbyHelpers";

const router = useRouter();
const { data } = useSiteData();
const { locale, setLocale, ensureTranslated, tr } = useLocale();
const transitionMode = useTransitionMode();
const aboutReturn = useAboutReturnState();
const aboutData = computed(() => data.value?.aboutData || {});
const gallery = computed(() => aboutData.value?.gallery || []);

const localizedAboutTitle = computed(() => {
  if (locale.value === "de" && aboutData.value?.translations?.de?.title) {
    return aboutData.value.translations.de.title;
  }
  return tr(aboutData.value?.title);
});

const localizedAboutDesc = computed(() => {
  if (locale.value === "de" && aboutData.value?.translations?.de?.descHtml) {
    return aboutData.value.translations.de.descHtml;
  }
  return tr(aboutData.value?.descHtml);
});

function localizedCaption(item: any) {
  if (locale.value === "de" && item?.translations?.de?.captionHtml) {
    return item.translations.de.captionHtml;
  }
  return tr(item?.captionHtml);
}

async function switchAboutLang(lang: "en" | "de") {
  await setLocale(lang);
  if (lang === "de") {
    const texts: string[] = [];
    if (aboutData.value?.title && !aboutData.value?.translations?.de?.title) texts.push(aboutData.value.title);
    if (aboutData.value?.descHtml && !aboutData.value?.translations?.de?.descHtml) texts.push(aboutData.value.descHtml);
    (gallery.value || []).forEach((item: any) => {
      if (item?.captionHtml && !item?.translations?.de?.captionHtml) texts.push(item.captionHtml);
    });
    if (texts.length) ensureTranslated(texts);
  }
}

useHead(() => ({
  title: aboutData.value?.seo?.title || "About",
}));

const activeIdx = ref(0);
const hideBeforeAnim = ref(import.meta.client);
const sigWrapRef = ref<HTMLElement | null>(null);
let isClosing = false;

function nextSlide() {
  if (!gallery.value.length) return;
  activeIdx.value = (activeIdx.value + 1) % gallery.value.length;
}

function stripOuterP(html = "") {
  return html.replace(/^<p>/i, "").replace(/<\/p>$/i, "").trim();
}

function closeAbout() {
  if (isClosing) return;
  isClosing = true;
  const { $gsap, $lenis } = useNuxtApp() as any;
  const targetPath = aboutReturn.value?.path || "/";
  const isReturningToCase = targetPath.startsWith("/cases/");

  if (!$gsap) {
    if (isReturningToCase) transitionMode.value = "about-to-case";
    router.push(targetPath);
    return;
  }

  $lenis?.stop?.();
  const tl = $gsap.timeline({
    defaults: { duration: 0.75, ease: "power3.out" },
    onComplete: () => {
      if (isReturningToCase) transitionMode.value = "about-to-case";
      router.push(targetPath);
    },
  });
  tl.to(".page-about__inner", { y: "60vh", opacity: 0 }, 0);
  tl.to(".page-about__close", { y: "60vh", opacity: 0 }, 0);
  tl.to(".about-gallery", { y: "-60vh" }, 0);
  tl.to(".about-gallery__inner", { yPercent: 100 }, 0);
  tl.to(".about-gallery__images", { yPercent: -100 }, 0);
  tl.to([".page-about__title", ".page-about__lang", ".page-about__desc"], { opacity: 0, duration: 0.3 }, 0);
}

let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  const { $gsap, $ScrollTrigger, $lenis } = useNuxtApp() as any;
  window.scrollTo(0, 0);
  $lenis?.scrollTo?.(0, { immediate: true, force: true });

  if ($gsap) {
    $lenis?.stop?.();
    const tl = $gsap.timeline({
      defaults: { duration: 1, ease: "power3.out" },
      onComplete: () => {
        $lenis?.start?.();
        $lenis?.resize?.();
        $ScrollTrigger?.refresh?.();
      },
    });
    tl.from(".page-about__inner", { y: "60vh", opacity: 0, clearProps: "all" }, 0);
    tl.from(".about-gallery", { y: "-60vh", clearProps: "y" }, 0);
    tl.from(".page-about__close", { y: "60vh", opacity: 0, clearProps: "all" }, 0);
    tl.from(".about-gallery__inner", { yPercent: 100, clearProps: "yPercent" }, 0);
    tl.from(".about-gallery__images", { yPercent: -100, clearProps: "yPercent" }, 0);
    tl.from([".page-about__title", ".page-about__lang", ".page-about__desc"], { opacity: 0, clearProps: "opacity" }, 0.3);

    if (sigWrapRef.value) {
      const paths = sigWrapRef.value.querySelectorAll<SVGPathElement>(".sig-stroke");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
      });

      const playSignature = () => {
        const sigTl = $gsap.timeline();
        const main = sigWrapRef.value?.querySelector<SVGPathElement>(".sig-main");
        const dot = sigWrapRef.value?.querySelector<SVGPathElement>(".sig-dot");
        const flourish = sigWrapRef.value?.querySelector<SVGPathElement>(".sig-flourish");
        if (main) sigTl.to(main, { strokeDashoffset: 0, duration: 1.85, ease: "power1.inOut" }, 0);
        if (dot) sigTl.to(dot, { strokeDashoffset: 0, duration: 0.18, ease: "power2.out" }, 1.65);
        if (flourish) sigTl.to(flourish, { strokeDashoffset: 0, duration: 0.65, ease: "power2.out" }, 1.85);
      };

      if ($ScrollTrigger) {
        $ScrollTrigger.create({
          trigger: sigWrapRef.value,
          start: "top 90%",
          once: true,
          onEnter: playSignature,
        });
      } else {
        setTimeout(playSignature, 900);
      }
    }
  }
  hideBeforeAnim.value = false;

  timer = setInterval(nextSlide, 4500);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>
