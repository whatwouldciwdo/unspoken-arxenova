<template>
  <main class="page-about __page" :style="hideBeforeAnim ? { opacity: 0 } : undefined">
    <div class="page-about__inner">
      <div class="page-about__content">
        <div class="page-about__left">
          <h1 class="page-about__title">{{ tr(aboutData?.title) }}</h1>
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
                  v-html="stripOuterP(tr(item.captionHtml))"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="page-about__right">
          <div class="page-about__desc">
            <span class="rich-text" v-html="tr(aboutData?.descHtml)" />
          </div>
          <div class="page-about__signature" v-html="aboutData?.signatureHtml || ABOUT_SIGNATURE_HTML" />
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
const { tr } = useLocale();
const transitionMode = useTransitionMode();
const aboutReturn = useAboutReturnState();
const aboutData = computed(() => data.value?.aboutData || {});
const gallery = computed(() => aboutData.value?.gallery || []);

useHead(() => ({
  title: aboutData.value?.seo?.title || "About",
}));

const activeIdx = ref(0);
const hideBeforeAnim = ref(import.meta.client);
let isClosing = false;

function nextSlide() {
  if (!gallery.value.length) return;
  activeIdx.value = (activeIdx.value + 1) % gallery.value.length;
}

function stripOuterP(html = "") {
  return html.replace(/^<p>/i, "").replace(/<\/p>$/i, "").trim();
}

// 1:1 About Leave animation (WR in DwAQhwlc.js) -> returns to previous Case page or Home!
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
  tl.to([".page-about__title", ".page-about__desc"], { opacity: 0, duration: 0.3 }, 0);
}

let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  const { $gsap, $lenis } = useNuxtApp() as any;
  window.scrollTo(0, 0);
  $lenis?.scrollTo?.(0, { immediate: true, force: true });

  // 1:1 About Enter animation (KE in DwAQhwlc.js: duration 1s, power3.out)
  if ($gsap) {
    $lenis?.stop?.();
    const tl = $gsap.timeline({
      defaults: { duration: 1, ease: "power3.out" },
      onComplete: () => {
        $lenis?.start?.();
        $lenis?.resize?.();
      },
    });
    tl.from(".page-about__inner", { y: "60vh", opacity: 0, clearProps: "all" }, 0);
    tl.from(".about-gallery", { y: "-60vh", clearProps: "y" }, 0);
    tl.from(".page-about__close", { y: "60vh", opacity: 0, clearProps: "all" }, 0);
    tl.from(".about-gallery__inner", { yPercent: 100, clearProps: "yPercent" }, 0);
    tl.from(".about-gallery__images", { yPercent: -100, clearProps: "yPercent" }, 0);
    tl.from([".page-about__title", ".page-about__desc"], { opacity: 0, clearProps: "opacity" }, 0.3);
  }
  hideBeforeAnim.value = false;

  timer = setInterval(nextSlide, 4500);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>
