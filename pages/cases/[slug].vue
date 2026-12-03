<template>
  <main
    v-if="caseObj"
    class="page-case __page"
    :class="`--theme-${caseObj.theme || 'dark'}`"
    :style="hideBeforeAnim ? { opacity: 0 } : undefined"
    data-v-26cc3512
  >
    <header class="the-sub-header" :class="{ 'is-hidden': !showSubHeader }" data-v-26cc3512 data-v-20d2d4d9>
      <div class="the-sub-header__content container" data-v-20d2d4d9>
        <a class="the-sub-header__title logo" href="#hero" data-v-20d2d4d9 @click.prevent="scrollToTop">
          {{ localizedCaseName(caseObj) }}
        </a>
      </div>
    </header>

    <div
      class="case-temp container"
      :style="{
        '--v1162cea4': totalGroups,
        '--v40549ff2': Math.max(0, totalGroups - 1 - currentGroupIdx),
        '--v674d7be0': Math.max(0, currentGroupIdx),
      }"
      data-v-26cc3512
      data-v-7301b746
    >
      <div ref="tempInnerRef" class="case-temp__inner" data-v-7301b746 />
    </div>

    <div
      class="page-case__content"
      :style="overscrollActive ? { transform: `translateY(${(-5 * overscrollProgress).toFixed(2)}vh)` } : {}"
      data-v-26cc3512
    >
      <section class="case-hero container" id="hero" data-v-26cc3512 data-v-8048d5e7>
        <h1 ref="heroTitleRef" class="case-hero-title heading-1" data-v-8048d5e7 data-v-965558e3>
          <span
            v-for="(word, wIdx) in titleWords"
            :key="wIdx"
            style="display:inline-block;overflow:hidden;vertical-align:top;white-space:nowrap;margin-right:0.22em;padding-bottom:0.08em;"
          >
            <span v-for="(ch, cIdx) in word" :key="cIdx" class="gsap-char" style="display:inline-block;">{{ ch }}</span>
          </span>
        </h1>
      </section>

      <section class="case-content container" data-v-26cc3512 data-v-b555b524>
        <div class="case-content__draggable-bounds" data-v-b555b524 />
        <div class="case-content__inner" data-v-b555b524>
          <div
            ref="folderRef"
            class="case-folder"
            :style="{ '--d3768224': caseObj.color, '--v4a91e948': firstCaseColor }"
            data-v-26cc3512
            data-v-a4205e7e
          >
            <div class="case-folder__inner" data-v-a4205e7e>
              <div class="case-folder-tags" data-v-a4205e7e data-v-1d270748>
                <div
                  v-for="(tabCase, tabIdx) in groupCases"
                  :key="tabCase.slug"
                  class="case-folder-tags__page"
                  :class="{ '--active': tabCase.slug === caseObj.slug }"
                  :style="{ '--bg-color': tabCase.color }"
                  data-v-1d270748
                >
                  <a
                    v-for="(slotCase, slotIdx) in groupCases"
                    :key="slotCase.slug"
                    :href="`/cases/${slotCase.slug}`"
                    class="case-folder-tags__item"
                    :class="{ 'router-link-active router-link-exact-active': slotCase.slug === caseObj.slug }"
                    data-v-1d270748
                    @click.prevent="triggerPageTurn(slotCase.slug)"
                  >
                    <FolderTag
                      :label="localizedCaseName(slotCase)"
                      :text-color="getTextColorForBg(tabCase.color, tabCase.theme)"
                      :bg-color="tabCase.color"
                      :visible="slotIdx === tabIdx"
                      :show-lock="true"
                      :locked="Boolean(slotCase.blurred)"
                      :compact="groupCases.length >= 3"
                      data-v-1d270748
                    />
                  </a>
                </div>
              </div>

              <div
                v-if="caseObj.blurred"
                class="case-sealed-overlay"
                role="status"
                aria-live="polite"
              >
                <div class="case-sealed-card">
                  <p class="case-sealed-eyebrow">
                    {{ locale === "de" ? "WIRD GERADE GESCHRIEBEN" : "CURRENTLY BEING WRITTEN" }}
                  </p>
                  <h2 class="case-sealed-title">
                    {{
                      locale === "de"
                        ? "Dieses Kapitel wird noch geschrieben."
                        : "This chapter is still being written."
                    }}
                  </h2>
                  <p class="case-sealed-desc">
                    {{
                      locale === "de"
                        ? "Der Autor fasst diese Gedanken noch in Worte. Manche Seiten brauchen mehr Zeit, um an die Oberfläche zu gelangen – schau bald wieder vorbei oder öffne eine bereits vollendete Akte im Archiv."
                        : "The author is still putting these thoughts into words. Certain pages require more time before they surface—return soon, or open a completed dossier from the archive."
                    }}
                  </p>
                  <div class="case-sealed-actions">
                    <NuxtLink
                      v-if="firstUnblurredCase"
                      :to="`/cases/${firstUnblurredCase.slug}`"
                      class="case-sealed-btn case-sealed-btn--primary"
                    >
                      {{
                        locale === "de"
                          ? `${localizedCaseName(firstUnblurredCase)} öffnen →`
                          : `Open ${localizedCaseName(firstUnblurredCase)} →`
                      }}
                    </NuxtLink>
                    <NuxtLink to="/" class="case-sealed-btn">
                      {{ locale === "de" ? "← Zurück zum Archiv" : "← Return to Archive" }}
                    </NuxtLink>
                  </div>
                </div>
              </div>

              <div
                class="case-folder-sheet-wrapper"
                :class="{ 'is-blurred-dossier': caseObj.blurred }"
                :aria-hidden="caseObj.blurred ? 'true' : undefined"
                data-v-a4205e7e
                data-v-f4477a96
              >
                <div ref="sheetRef" class="case-folder-sheet" data-v-f4477a96>
                  <div class="case-folder-sheet__inner" data-v-f4477a96>
                    <div class="case-folder-sheet__left" data-v-f4477a96>
                      <div class="case-folder-sheet__photo" data-v-f4477a96>
                        <img v-if="caseObj.sheet?.photo" :src="caseObj.sheet.photo" :alt="caseObj.name" data-v-f4477a96 />
                        <ScrapbookBlock
                          v-for="(clip, idx) in caseObj.sheet?.paperclips || []"
                          :key="clip.id || idx"
                          :item="clip"
                          :viewport-width="viewportWidth"
                          :in-sheet="true"
                        />
                      </div>
                      <div class="case-folder-sheet__info-wrapper" data-v-f4477a96>
                        <div v-if="localizedSheet('born')" class="case-folder-sheet__info" data-v-f4477a96>
                          <p data-v-f4477a96>{{ localizedSheet('bornLabel') || t('case.born') }}</p>
                          <p data-v-f4477a96>{{ localizedSheet('born') }}</p>
                        </div>
                        <div v-if="localizedSheet('died')" class="case-folder-sheet__info" data-v-f4477a96>
                          <p data-v-f4477a96>{{ localizedSheet('diedLabel') || t('case.died') }}</p>
                          <p data-v-f4477a96>{{ localizedSheet('died') }}</p>
                        </div>
                      </div>
                    </div>
                    <div class="case-folder-sheet__right" data-v-f4477a96>
                      <span class="rich-text case-folder-sheet__desc" data-v-f4477a96 v-html="localizedSheet('descHtml')" />
                      <CipherVault
                        v-if="!caseObj.blurred && (caseObj.vaultMeta?.enabled || (caseObj.vault && caseObj.vault.length))"
                        :slug="caseObj.slug"
                        :active-count="caseObj.vaultMeta?.activeCount ?? caseObj.vault?.length ?? 0"
                        :total-slots="caseObj.vaultMeta?.totalSlots ?? caseObj.vaultSlots ?? 7"
                      />
                    </div>
                  </div>
                  <div class="case-folder-sheet__clip" data-v-f4477a96>
                    <span v-for="n in 9" :key="n" data-v-f4477a96 />
                  </div>
                  <div class="case-folder-sheet__overlay" data-v-f4477a96 />
                  <div class="case-folder-sheet__marks" data-v-f4477a96 />
                </div>
              </div>

              <div
                class="case-folder-scrapbook"
                :class="{ 'is-blurred-dossier': caseObj.blurred }"
                :aria-hidden="caseObj.blurred ? 'true' : undefined"
                :style="{
                  '--v67c6d980': `${caseObj.bottomOffsetLg || 30}rem`,
                  '--v67c6d8bd': `${caseObj.bottomOffsetMd || 30}rem`,
                  '--v67c6d8a1': `${caseObj.bottomOffsetSm || 30}rem`,
                }"
                data-v-a4205e7e
                data-v-8998ab40
              >
                <div
                  v-for="(sb, sbIdx) in caseObj.scrapbook || []"
                  :key="sb.id || sbIdx"
                  ref="scrapbookRefs"
                  class="scrapbook-item"
                  :class="[
                    sb.customClass || '',
                    {
                      'scrapbook-item--ruler': (sb.items || []).some((i: any) => i.type === 'content-ruler'),
                      'draggable-item': sb.draggable,
                    },
                  ]"
                  :data-pos-x="getSbPos(sb).x"
                  :data-pos-y="getSbPos(sb).y"
                  :style="{
                    '--v706c7a7e': `calc(${getSbPos(sb).x * 1.1}% - 0px)`,
                    '--v37fe5f5b': `calc(${getSbPos(sb).y}% - 0px)`,
                    '--v62ad3e4d': getSbPos(sb).mt,
                    '--v005d4b9a': getSbPos(sb).mb,
                  }"
                  data-v-8998ab40
                  data-v-65d971b8
                >
                  <div class="scrapbook-item__inner" data-v-65d971b8>
                    <ScrapbookBlock
                      v-for="(child, cIdx) in sb.items || []"
                      :key="child.id || cIdx"
                      :item="child"
                      :viewport-width="viewportWidth"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              ref="coverRef"
              class="case-folder__cover"
              :style="initialPageTurn ? { transform: 'rotateY(0deg)', zIndex: 50 } : undefined"
              data-v-a4205e7e
            >
              <div class="case-folder__cover__front" data-v-a4205e7e>
                <div class="case-folder__cover__front__overlay" data-v-a4205e7e />
                <div
                  class="case-folder__cover__front__shadow"
                  :style="initialPageTurn ? { opacity: 1 } : undefined"
                  data-v-a4205e7e
                />
              </div>
              <div class="case-folder__cover__back" data-v-a4205e7e>
                <div class="case-folder__cover__back__overlay" data-v-a4205e7e />
              </div>
              <div class="case-folder__cover__shadow" data-v-a4205e7e />
            </div>
          </div>
        </div>
      </section>

      <a
        :href="`/cases/${nextCase.slug}`"
        ref="nextFolderRef"
        class="case-next-folder container"
        :style="{ '--v61f0c407': nextText, '--v640111c2': nextCase.color }"
        data-v-26cc3512
        data-v-dc037976
        @click.prevent="triggerFolderNext"
      >
        <div class="case-next-folder__inner" data-v-dc037976>
          <h2 class="case-hero-title heading-2" data-v-dc037976 data-v-965558e3>{{ localizedCaseName(nextCase) }}</h2>
        </div>
      </a>
    </div>

    <a
      :href="`/cases/${nextCase.slug}`"
      ref="nextWidgetRef"
      class="case-next-widget"
      :class="{ 'is-overscroll': overscrollActive, 'is-disabled': !showNextWidget || isLeavingNext }"
      :style="{
        '--v4734f9b6': nextText,
        '--v090e97b1': nextCase.color,
        '--v62f35012': `${(-100 + 100 * overscrollProgress).toFixed(2)}%`,
      }"
      data-v-26cc3512
      data-v-6b97b7b7
      @click.prevent="triggerFolderNext"
    >
      <div class="case-next-widget__info" data-v-6b97b7b7>
        <div class="case-next-widget__info__inner" data-v-6b97b7b7>
          <div class="case-next-widget__name" data-v-6b97b7b7>{{ localizedCaseName(nextCase) }}</div>
          <div class="case-next-widget__category" data-v-6b97b7b7>
            {{ nextCase.blurred ? (locale === "de" ? "Wird noch geschrieben" : "Still being written") : nextCategory }}
          </div>
        </div>
      </div>
      <div class="case-next-widget__action" data-v-6b97b7b7>
        <div class="case-next-widget__action__inner" data-v-6b97b7b7>
          <div class="case-next-widget__progress-text" data-v-6b97b7b7>
            <span data-v-6b97b7b7>{{ t("case.keepScrolling") }}</span>
          </div>
          <div class="case-next-widget__button" data-v-6b97b7b7>
            <span data-v-6b97b7b7>{{ t("case.next") }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="1.15em" height="1.15em" viewBox="0 0 24 24" data-v-6b97b7b7>
              <path fill="currentColor" d="M4 11v2h12l-5.5 5.5l1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5L16 11z" />
            </svg>
          </div>
        </div>
        <div class="case-next-widget__action__progress" data-v-6b97b7b7 />
      </div>
    </a>
  </main>
</template>

<script setup lang="ts">
import { getTextColorForBg, resolveResponsiveTransform } from "~/utils/mosbyHelpers";

const route = useRoute();
const router = useRouter();
const { data } = useSiteData();
const { locale, t, tr } = useLocale();
const transitionMode = useTransitionMode();
const aboutReturn = useAboutReturnState();

const viewportWidth = ref(1440);
const slug = computed(() => String(route.params.slug || ""));
const siteConfig = computed(() => data.value?.siteConfig || {});
const casesData = computed(() => data.value?.casesData || {});
const caseObj = computed(() => casesData.value[slug.value] || Object.values(casesData.value)[0]);

function localizedCaseName(c: any) {
  if (locale.value === "de" && c?.translations?.de?.name) return c.translations.de.name;
  return c?.name || "";
}

function localizedSheet(field: string) {
  if (locale.value === "de" && caseObj.value?.translations?.de?.sheet?.[field]) {
    return caseObj.value.translations.de.sheet[field];
  }
  return tr(caseObj.value?.sheet?.[field] || "");
}

useHead(() => ({
  title: caseObj.value?.seoTitle || `${localizedCaseName(caseObj.value) || "File"}—Dzul's Files`,
}));

const totalGroups = computed(() => (siteConfig.value?.groups || []).length || 4);
const currentGroupIdx = computed(() => {
  const idx = (siteConfig.value?.groups || []).findIndex((g: any) => g.caseSlugs?.includes(caseObj.value?.slug));
  return idx >= 0 ? idx : 0;
});
const currentGroup = computed(() => {
  return (siteConfig.value?.groups || [])[currentGroupIdx.value] || siteConfig.value?.groups?.[0];
});
const groupCases = computed(() => (currentGroup.value?.caseSlugs || []).map((s: string) => casesData.value[s]).filter(Boolean));
const firstCaseColor = computed(() => groupCases.value[0]?.color || caseObj.value?.color || "#1E4BD7");

const allSlugs = computed(() => (siteConfig.value?.groups || []).flatMap((g: any) => g.caseSlugs || []));
const curIdx = computed(() => allSlugs.value.indexOf(caseObj.value?.slug));
const prevSlug = computed(() => allSlugs.value[curIdx.value > 0 ? curIdx.value - 1 : allSlugs.value.length - 1] || "");
const nextSlug = computed(() => allSlugs.value[curIdx.value < allSlugs.value.length - 1 ? curIdx.value + 1 : 0] || "");
const nextCase = computed(() => casesData.value[nextSlug.value] || caseObj.value || {});
const firstUnblurredCase = computed(() => {
  for (const s of allSlugs.value) {
    const c = casesData.value[s];
    if (c && !c.blurred && c.slug !== caseObj.value?.slug) return c;
  }
  return null;
});
const nextText = computed(() => getTextColorForBg(nextCase.value?.color, nextCase.value?.theme));
const nextCategory = computed(() => {
  const g = (siteConfig.value?.groups || []).find((grp: any) => grp.caseSlugs?.includes(nextCase.value?.slug));
  if (locale.value === "de" && g?.translations?.de?.category) return g.translations.de.category;
  return tr(g?.category || "");
});

const titleWords = computed(() => localizedCaseName(caseObj.value).split(" "));

function getSbPos(sb: any) {
  const t = resolveResponsiveTransform(sb.transforms, viewportWidth.value);
  return {
    x: t.positionX !== "" && t.positionX != null ? parseFloat(t.positionX) : 0,
    y: t.positionY !== "" && t.positionY != null ? parseFloat(t.positionY) : 0,
    mt: t.marginTop !== "" && t.marginTop != null ? `${t.marginTop}%` : "0px",
    mb: t.marginBottom !== "" && t.marginBottom != null ? `${t.marginBottom}%` : "0px",
  };
}

const showSubHeader = ref(false);
const showNextWidget = ref(false);
const overscrollActive = ref(false);
const overscrollProgress = ref(0);
const isLeavingNext = ref(false);
const hideBeforeAnim = ref(import.meta.client && transitionMode.value === "folder-next");
const initialPageTurn = ref(import.meta.client && transitionMode.value === "page-turn");

const heroTitleRef = ref<HTMLElement | null>(null);
const folderRef = ref<HTMLElement | null>(null);
const coverRef = ref<HTMLElement | null>(null);
const sheetRef = ref<HTMLElement | null>(null);
const nextFolderRef = ref<HTMLElement | null>(null);
const nextWidgetRef = ref<HTMLElement | null>(null);
const tempInnerRef = ref<HTMLElement | null>(null);
const scrapbookRefs = ref<HTMLElement[]>([]);

function scrollToTop() {
  const { $lenis } = useNuxtApp();
  ($lenis as any)?.scrollTo?.(0, { force: true });
}

function closeToHome() {
  if (isLeavingNext.value) return;
  isLeavingNext.value = true;
  runFolderCloseToHome(currentGroupIdx.value, () => {
    router.push("/");
  });
}

function triggerPageTurn(targetSlug: string) {
  if (isLeavingNext.value || !targetSlug || targetSlug === caseObj.value?.slug) return;
  isLeavingNext.value = true;
  const { $gsap, $lenis } = useNuxtApp() as any;

  if (!$gsap) {
    transitionMode.value = "page-turn";
    router.push(`/cases/${targetSlug}`);
    return;
  }

  $gsap.set(".case-hero-title", { zIndex: 0 });
  $gsap.set(".case-folder__cover", { zIndex: 50 });
  $lenis?.stop?.();
  $lenis?.scrollTo?.(0, { duration: 0.75, force: true });

  const tl = $gsap.timeline({
    defaults: { duration: 0.75, ease: "power3.out" },
    onComplete: () => {
      transitionMode.value = "page-turn";
      router.push(`/cases/${targetSlug}`);
    },
  });

  tl.to(".scrapbook-item", { y: "50vh", duration: 0.25, ease: "power2.in" }, 0);
  tl.to(".case-hero-title .gsap-char", { xPercent: 150, opacity: 0, duration: 0.5, stagger: 0.02 }, 0.15);
  tl.fromTo(".case-folder__cover", { rotateY: -180 }, { rotateY: 0 }, 0.15);
  tl.fromTo(".case-folder__cover__front__shadow", { opacity: 0 }, { opacity: 1 }, 0.15);
}

function triggerFolderNext() {
  if (isLeavingNext.value || !nextCase.value?.slug) return;
  isLeavingNext.value = true;
  const { $gsap, $lenis } = useNuxtApp() as any;
  const isDesktop = window.innerWidth >= 1024;
  const targetUrl = `/cases/${nextCase.value.slug}`;

  const runLeaveTimeline = () => {
    $lenis?.stop?.();
    if (!$gsap) {
      transitionMode.value = "folder-next";
      router.push(targetUrl);
      return;
    }

    const tl = $gsap.timeline({
      onComplete: () => {
        transitionMode.value = "folder-next";
        router.push(targetUrl);
      },
    });

    if (isDesktop) {
      tl.to(".case-folder", { y: "-75vh", duration: 0.35, ease: "power1.in" }, 0);
      tl.to(
        ".case-next-folder",
        { y: `${-10 - 5 * (1 - overscrollProgress.value)}vh`, duration: 0.35, ease: "power2.in" },
        0
      );
    } else {
      tl.to([".case-folder", ".case-next-widget"], { y: "-100vh", duration: 0.35, ease: "power1.in" }, 0);
    }
  };

  const limit = $lenis?.limit || Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const currentY = $lenis?.scroll ?? window.scrollY;
  if (!overscrollActive.value && isDesktop && currentY < limit - 20) {
    $lenis?.scrollTo?.(document.body.scrollHeight, {
      duration: 0.85,
      force: true,
      onComplete: runLeaveTimeline,
    });
  } else {
    runLeaveTimeline();
  }
}

onMounted(() => {
  viewportWidth.value = window.innerWidth;
  const onResize = () => (viewportWidth.value = window.innerWidth);
  window.addEventListener("resize", onResize);

  const { $gsap, $ScrollTrigger, $Flip, $lenis } = useNuxtApp() as any;
  const mode = transitionMode.value;
  transitionMode.value = "default";

  if ($gsap) {
    const isDesktop = window.innerWidth >= 1024;
    if (mode === "folder-open" && $Flip && folderRef.value && tempInnerRef.value) {
      window.scrollTo(0, 0);
      $lenis?.scrollTo?.(0, { immediate: true, force: true });
      $lenis?.stop?.();
      const contentInner = document.querySelector(".case-content__inner") as HTMLElement;
      const folderEl = folderRef.value;
      const coverEl = coverRef.value;
      const coverShadow = document.querySelector(".case-folder__cover__shadow");
      const otherTags = document.querySelectorAll(".case-folder-tags__page:not(.--active) .tag.is-visible");

      $gsap.set(".case-folder-tags", { width: 0 });
      tempInnerRef.value.appendChild(folderEl);
      void folderEl.offsetWidth; // Force reflow so GSAP Flip captures exact -90deg horizontal geometry
      const state = $Flip.getState(folderEl);
      contentInner.appendChild(folderEl);
      if (coverEl) $gsap.set(coverEl, { rotateY: -3, x: "-1rem" });

      const openTl = $gsap.timeline({ defaults: { duration: 1.5, ease: "power3.inOut" }, paused: true });
      const chars = heroTitleRef.value?.querySelectorAll(".gsap-char");
      if (chars?.length) {
        $gsap.set(chars, { xPercent: -150, opacity: 0 });
        openTl.to(chars, { xPercent: 0, opacity: 1, duration: 0.65, stagger: 0.025, ease: "power2.out", clearProps: "transform,opacity" }, 0.65);
      }
      if (coverEl) {
        openTl.fromTo(coverEl, { rotateY: -3 }, { rotateY: -180, duration: 1.5, ease: "power3.inOut" }, 0);
        openTl.fromTo(coverEl, { x: "-1rem" }, { x: 0, duration: 0.5, ease: "power3.inOut", clearProps: "x" }, 0);
      }
      if (coverShadow) {
        openTl.to(coverShadow, { opacity: 1, duration: 0.35 }, 0.25);
        openTl.to(coverShadow, { opacity: 0, duration: 0.3 }, 0.6);
      }
      if (otherTags.length) {
        openTl.from(otherTags, { y: "100%", duration: 0.6, stagger: 0.05, ease: "power3.out", clearProps: "y" }, 0.9);
      }
      const sbEls = document.querySelectorAll(".scrapbook-item");
      if (sbEls.length) {
        $gsap.set(sbEls, { y: "50vh", opacity: 0 });
        openTl.to(sbEls, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "y,opacity" }, 1);
      }

      $Flip.from(state, {
        duration: 1.5,
        ease: "power3.inOut",
        onStart: () => openTl.play(),
        onComplete: () => {
          $gsap.set(".case-folder-tags", { clearProps: "width" });
          $lenis?.start?.();
          $lenis?.resize?.();
        },
      });
      hideBeforeAnim.value = false;
    } else if (mode === "about-to-case") {
      const savedY = aboutReturn.value?.scrollY || 0;
      aboutReturn.value = { path: "/", scrollY: 0 };
      window.scrollTo(0, savedY);
      $lenis?.scrollTo?.(savedY, { immediate: true, force: true });
      $lenis?.start?.();

      const tl = $gsap.timeline({
        defaults: { duration: 1, ease: "power3.out" },
        onComplete: () => {
          $lenis?.resize?.();
        },
      });
      tl.from(".page-case__content", { x: "-100vw", duration: 0.9, clearProps: "x" }, 0);
      tl.from(".case-hero-title", { x: "-50vw", duration: 0.9, clearProps: "x" }, 0);
      tl.from(".case-folder-sheet", { x: "-10vw", duration: 1, clearProps: "x" }, 0);
      tl.from(".scrapbook-item", { x: "-100vw", clearProps: "x" }, 0);
      hideBeforeAnim.value = false;
    } else if (mode === "page-turn") {
      window.scrollTo(0, 0);
      $lenis?.scrollTo?.(0, { immediate: true, force: true });
      $lenis?.stop?.();

      const tl = $gsap.timeline({
        defaults: { duration: 0.75, ease: "power3.in" },
        onComplete: () => {
          initialPageTurn.value = false;
          if (coverRef.value) $gsap.set(coverRef.value, { clearProps: "zIndex" });
          $lenis?.start?.();
          $lenis?.resize?.();
        },
      });
      const chars = heroTitleRef.value?.querySelectorAll(".gsap-char");
      if (chars?.length) {
        $gsap.set(chars, { xPercent: 150, opacity: 0 });
        tl.to(chars, { xPercent: 0, opacity: 1, duration: 0.5, stagger: -0.025, ease: "power2.out", clearProps: "transform,opacity" }, 0.2);
      }
      if (coverRef.value) tl.fromTo(coverRef.value, { rotateY: 0 }, { rotateY: -180 }, 0);
      const frontShadow = document.querySelector(".case-folder__cover__front__shadow");
      if (frontShadow) tl.fromTo(frontShadow, { opacity: 1 }, { opacity: 0 }, 0);
      const sbEls = document.querySelectorAll(".scrapbook-item");
      if (sbEls.length) {
        $gsap.set(sbEls, { y: "50vh" });
        tl.to(sbEls, { y: 0, duration: 0.5, ease: "power3.out", clearProps: "y" }, 0.55);
      }
      hideBeforeAnim.value = false;
    } else if (mode === "folder-next" && isDesktop) {
      window.scrollTo(0, 0);
      $lenis?.scrollTo?.(0, { immediate: true, force: true });
      $lenis?.stop?.();
      const titleEl = heroTitleRef.value;
      const contentEl = document.querySelector(".case-content");
      const titleTop = titleEl?.getBoundingClientRect().top || 0;
      const contentTop = contentEl?.getBoundingClientRect().top || 0;
      const startY = window.innerHeight * 0.6;
      const containerOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--container-offset")) || 32;
      const isDarkTheme = caseObj.value?.theme === "dark";

      const tl = $gsap.timeline({
        onComplete: () => {
          $lenis?.start?.();
          $lenis?.resize?.();
        },
      });

      if (sheetRef.value) {
        tl.from(sheetRef.value, { y: "50vh", duration: 0.6, ease: "power3.out", clearProps: "y" }, 0);
      }
      if (folderRef.value) {
        tl.from(folderRef.value, { y: startY - contentTop, duration: 0.6, ease: "power3.out", clearProps: "y" }, 0);
      }
      if (titleEl) {
        tl.from(
          titleEl,
          {
            y: startY - titleTop + containerOffset,
            color: isDarkTheme ? "#000" : "#fff",
            scale: 0.666,
            transformOrigin: "left top",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "all",
          },
          0
        );
      }
      const visibleTags = document.querySelectorAll(".case-folder-tags__page .tag.is-visible");
      if (visibleTags.length) {
        tl.from(visibleTags, { y: "100%", duration: 0.75, ease: "power3.out", stagger: -0.05, clearProps: "y" }, 0.05);
      }
      hideBeforeAnim.value = false;
    } else {
      hideBeforeAnim.value = false;
      $lenis?.start?.();
      const tl = $gsap.timeline({ defaults: { ease: "power3.out" } });
      const chars = heroTitleRef.value?.querySelectorAll(".gsap-char");
      if (chars?.length) {
        tl.from(chars, { xPercent: -100, opacity: 0, duration: 0.65, stagger: 0.025 }, 0);
      }
      if (folderRef.value) {
        tl.from(folderRef.value, { y: "24vh", duration: 1, clearProps: "y" }, 0);
      }
      if (coverRef.value) {
        tl.fromTo(coverRef.value, { rotateY: -12 }, { rotateY: -180, duration: 1.15, ease: "power2.inOut" }, 0.08);
      }
      if (sheetRef.value) {
        tl.from(sheetRef.value, { y: "10rem", opacity: 0, duration: 1, clearProps: "y,opacity" }, 0.1);
      }
    }
  }

  const updatePositions = () => {
    scrapbookRefs.value.forEach((el) => {
      if (!el) return;
      const px = parseFloat(el.dataset.posX || "0");
      const py = parseFloat(el.dataset.posY || "0");
      el.style.setProperty("--v706c7a7e", `calc(${px * 1.1}% - ${(el.offsetWidth * (px / 100)).toFixed(2)}px)`);
      el.style.setProperty("--v37fe5f5b", `calc(${py}% - ${(el.offsetHeight * (py / 100)).toFixed(2)}px)`);
    });
  };
  updatePositions();
  const ro = new ResizeObserver(updatePositions);
  scrapbookRefs.value.forEach((el) => el && ro.observe(el));

  const triggers: any[] = [];
  if ($gsap && $ScrollTrigger && window.innerWidth >= 1024) {
    scrapbookRefs.value.forEach((sb) => {
      const inner = sb?.querySelector(".scrapbook-item__inner");
      if (!inner) return;
      [...inner.children].forEach((child, idx) => {
        if (idx === 0) return;
        const travel = window.innerWidth * 0.02 * idx;
        const st = $ScrollTrigger.create({
          trigger: child,
          scrub: true,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self: any) => {
            if (!child.classList.contains("is-dragging")) {
              $gsap.set(child, { y: self.progress * travel });
            }
          },
        });
        triggers.push(st);
      });
    });
  }

  let overscrollAmt = 0;
  const maxOverscroll = 1800;
  let decayTimer: ReturnType<typeof setTimeout> | null = null;
  let triggered = false;

  const onLenisScroll = ({ scroll, limit }: { scroll: number; limit: number }) => {
    showSubHeader.value = scroll > 180;
    showNextWidget.value = scroll > 300;
    if (overscrollAmt > 0 && scroll < limit - 10) {
      overscrollAmt = 0;
      overscrollProgress.value = 0;
      overscrollActive.value = false;
    }
  };
  $lenis?.on?.("scroll", onLenisScroll);

  const onWheel = (e: WheelEvent) => {
    if (triggered || window.innerWidth < 1025 || document.body.style.overflow === "hidden") return;
    const limit = $lenis?.limit || 0;
    const scroll = $lenis?.scroll || window.scrollY;
    if (limit > 0 && scroll >= limit - 4 && e.deltaY > 0) {
      overscrollAmt = Math.min(maxOverscroll, overscrollAmt + e.deltaY);
      overscrollActive.value = true;
      overscrollProgress.value = overscrollAmt / maxOverscroll;

      if (overscrollProgress.value >= 1 && nextCase.value?.slug) {
        triggered = true;
        triggerFolderNext();
        return;
      }

      if (decayTimer) clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        if (!triggered) {
          overscrollAmt = 0;
          overscrollProgress.value = 0;
          overscrollActive.value = false;
        }
      }, 900);
    } else if (overscrollAmt > 0 && e.deltaY < 0) {
      overscrollAmt = Math.max(0, overscrollAmt + e.deltaY * 1.5);
      overscrollProgress.value = overscrollAmt / maxOverscroll;
      overscrollActive.value = overscrollAmt > 0;
    }
  };
  window.addEventListener("wheel", onWheel, { passive: true });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", onResize);
    window.removeEventListener("wheel", onWheel);
    $lenis?.off?.("scroll", onLenisScroll);
    ro.disconnect();
    triggers.forEach((st) => st.kill());
    if (decayTimer) clearTimeout(decayTimer);
  });
});
</script>
