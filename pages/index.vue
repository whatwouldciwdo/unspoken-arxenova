<template>
  <main class="page-home __page">
    <section class="section-hero container" id="hero" data-v-c295aa87>
      <div class="section-hero__inner" data-v-c295aa87>
        <h1
          ref="heroTitleRef"
          class="section-hero__title heading-1"
          :style="initialFolderClose ? { opacity: 0 } : undefined"
          data-v-c295aa87
        >
          <span
            v-for="(word, wIdx) in heroWords"
            :key="wIdx"
            class="hero-word-mask"
            style="display:inline-block;overflow:hidden;vertical-align:top;margin-right:0.22em;padding-bottom:0.06em;"
          >
            <span
              v-for="(ch, cIdx) in word"
              :key="cIdx"
              class="hero-char"
              style="display:inline-block;"
            >{{ ch }}</span>
          </span>
        </h1>
        <p
          ref="heroDescRef"
          class="section-hero__desc par-1"
          :style="initialFolderClose ? { opacity: 0 } : undefined"
          data-v-c295aa87
          v-html="localizedHeroDesc"
        />
      </div>
    </section>

    <div class="page-home__stack container">
      <div
        ref="stackRef"
        class="stack"
        :style="{ '--v0a4cad49': groups.length }"
        data-v-db042a42
        @mouseleave="resetHover"
      >
        <div
          v-for="(group, gIdx) in groups"
          :key="group.id"
          class="stack-group"
          :class="{
            'is-rotated': activeGroup !== -1 && gIdx > activeGroup,
            'is-unfolded': unfoldedGroup !== -1 && gIdx > unfoldedGroup,
          }"
          :style="{
            '--v6d06ac9e': group.coverText,
            '--v182a34ec': group.coverBg,
            '--v6f491356': gIdx,
            '--v11568192': groups.length - 1 - gIdx,
          }"
          data-v-db042a42
          data-v-a72804d3
        >
          <div
            class="stack-group__inner"
            :style="initialFolderClose && gIdx !== transitionGroupIdx ? { transform: 'translateY(120%)' } : undefined"
            data-v-a72804d3
          >
            <div
              class="stack-cover"
              :class="{
                'is-hovered': activeGroup === gIdx,
                'is-rotated': activeGroup !== -1 && (gIdx > activeGroup || (gIdx === activeGroup && activePage >= 0)),
                'is-unfolded': gIdx === groups.length - 1 || unfoldedGroup === gIdx,
              }"
              data-v-a72804d3
              data-v-6315b3c1
            >
              <div class="stack-cover__desc caption" data-v-6315b3c1>
                <span class="rich-text" data-v-6315b3c1 v-html="localizedField(group, 'descHtml')" />
              </div>
              <div class="stack-cover__category caption" data-v-6315b3c1>
                <span data-v-6315b3c1>{{ localizedField(group, 'category') }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="iconify iconify--custom" width="1em" height="1em" viewBox="0 0 12 12" data-v-6315b3c1>
                  <g fill="none">
                    <path d="M2.5 3.75L6.17542 8.25L9.5 3.75" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
                  </g>
                </svg>
              </div>
              <TheFooter v-if="gIdx === groups.length - 1" :footer="siteConfig?.footer || {}" />
            </div>

            <a
              v-for="(c, pIdx) in group.cases"
              :key="c.slug"
              :href="`/cases/${c.slug}`"
              class="stack-page"
              :class="{
                'is-rotated': activeGroup !== -1 && (gIdx > activeGroup || (gIdx === activeGroup && pIdx < activePage)),
              }"
              :style="{
                '--v09801972': c.textColor,
                '--v337d1dfc': c.color,
                '--v0395c95b': -pIdx,
              }"
              data-v-a72804d3
              data-v-4f4c0f3b
              @mouseenter="onPageHover(gIdx, pIdx, false)"
              @click.prevent="openFolder(c.slug, gIdx, pIdx)"
            >
              <div class="stack-page__bg" data-v-4f4c0f3b />
              <div class="stack-page__header" data-v-4f4c0f3b>
                <FolderTag
                  v-for="(tabCase, tIdx) in group.cases"
                  :key="tabCase.slug"
                  :label="localizedField(tabCase, 'name')"
                  :text-color="c.textColor"
                  :bg-color="c.color"
                  :visible="tIdx === pIdx"
                  :show-lock="true"
                  :locked="Boolean(tabCase.blurred)"
                  :compact="group.cases.length >= 3"
                  data-v-4f4c0f3b
                />
              </div>
              <div
                class="stack-page__unfold-area"
                data-v-4f4c0f3b
                @mouseenter.stop="onPageHover(gIdx, pIdx, true)"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { getTextColorForBg } from "~/utils/mosbyHelpers";

const router = useRouter();
const { data } = useSiteData();
const { locale, tr } = useLocale();
const siteConfig = computed(() => data.value?.siteConfig || {});
const casesData = computed(() => data.value?.casesData || {});

function localizedField(obj: any, field: string) {
  if (locale.value === "de" && obj?.translations?.de?.[field]) {
    return obj.translations.de[field];
  }
  return tr(obj?.[field]);
}

const heroWords = computed(() =>
  (localizedField(siteConfig.value?.hero, "title") || "Unspoken archives").split(" ")
);
const localizedHeroDesc = computed(() => localizedField(siteConfig.value?.hero, "descHtml"));
let isOpening = false;

useHead(() => ({
  title: localizedField(siteConfig.value?.seo, "title") || "Dzul's Files",
}));

const groups = computed(() => {
  return (siteConfig.value?.groups || [])
    .map((g: any) => {
      const cases = (g.caseSlugs || [])
        .map((slug: string) => casesData.value[slug])
        .filter(Boolean)
        .map((c: any) => ({
          ...c,
          textColor: getTextColorForBg(c.color, c.theme),
        }));
      const first = cases[0];
      const coverBg = first?.color || g.bgColor || "#1E4BD7";
      const coverText = getTextColorForBg(coverBg, first?.theme);
      return { ...g, cases, coverBg, coverText };
    })
    .filter((g: any) => g.cases.length > 0);
});

const activeGroup = ref(-1);
const activePage = ref(-1);
const unfoldedGroup = ref(-1);

function onPageHover(gIdx: number, pIdx: number, unfold: boolean) {
  if (isOpening) return;
  activeGroup.value = gIdx;
  activePage.value = pIdx;
  unfoldedGroup.value = unfold ? gIdx : -1;
}

function resetHover() {
  if (isOpening) return;
  activeGroup.value = -1;
  activePage.value = -1;
  unfoldedGroup.value = -1;
}

function openFolder(slug: string, gIdx: number, pIdx: number) {
  if (isOpening) return;
  isOpening = true;
  const { $gsap, $lenis } = useNuxtApp() as any;

  if (!$gsap || !stackRef.value) {
    transitionMode.value = "folder-open";
    router.push(`/cases/${slug}`);
    return;
  }

  const allGroups = Array.from(stackRef.value.children) as HTMLElement[];
  const otherGroups = [...allGroups.slice(0, gIdx), ...allGroups.slice(gIdx + 1)];
  const currentGroupEl = allGroups[gIdx];
  const otherPages = [...(currentGroupEl?.querySelectorAll(".stack-page") || [])].filter((_, i) => i !== pIdx);
  const otherHeaders = [...(currentGroupEl?.querySelectorAll(".stack-page__header") || [])].filter((_, i) => i !== pIdx);
  const coverEl = currentGroupEl?.querySelector(".stack-cover");
  const coverDesc = currentGroupEl?.querySelector(".stack-cover__desc");
  const coverCat = currentGroupEl?.querySelector(".stack-cover__category");
  const footer = currentGroupEl?.querySelector(".the-footer");

  $lenis?.scrollTo?.(0, { duration: 0.75, force: true });

  const tl = $gsap.timeline({
    defaults: { duration: 0.75, ease: "power2.out" },
    onComplete: () => {
      transitionMode.value = "folder-open";
      router.push(`/cases/${slug}`);
    },
  });

  if (heroDescRef.value) tl.to(heroDescRef.value, { y: "2rem", opacity: 0, duration: 0.45 }, 0.05);
  if (heroTitleRef.value) tl.to(heroTitleRef.value, { y: "2rem", opacity: 0, duration: 0.45 }, 0.15);
  if (otherGroups.length) tl.to(otherGroups, { yPercent: 120, stagger: 0.1 }, 0);
  if (coverDesc || coverCat) tl.to([coverDesc, coverCat].filter(Boolean), { opacity: 0, duration: 0.15 }, 0);
  if (footer) tl.to(footer, { opacity: 0, duration: 0.15 }, 0);
  if (otherHeaders.length) tl.to(otherHeaders, { yPercent: 110, duration: 0.4 }, 0);
  if (otherPages.length) tl.set(otherPages, { display: "none" }, 0.4);
  if (pIdx > 0 && coverEl) tl.to(coverEl, { opacity: 0, duration: 0.2 }, 0.25);
}

const heroTitleRef = ref<HTMLElement | null>(null);
const heroDescRef = ref<HTMLElement | null>(null);
const stackRef = ref<HTMLElement | null>(null);

const transitionMode = useTransitionMode();
const transitionGroupIdx = useTransitionGroupIdx();
const initialFolderClose = ref(import.meta.client && transitionMode.value === "folder-close");

onMounted(() => {
  const { $gsap, $lenis } = useNuxtApp() as any;
  const mode = transitionMode.value;
  const closedGroupIdx = transitionGroupIdx.value;
  transitionMode.value = "default";
  window.scrollTo(0, 0);
  $lenis?.scrollTo?.(0, { immediate: true, force: true });
  $lenis?.start?.();
  if (!$gsap) {
    initialFolderClose.value = false;
    return;
  }

  if (mode === "folder-close") {
    const tl = $gsap.timeline({
      defaults: { duration: 0.75, ease: "power2.out" },
      onComplete: () => {
        initialFolderClose.value = false;
      },
    });
    const groupsInner = Array.from(stackRef.value?.querySelectorAll(".stack-group__inner") || []) as HTMLElement[];
    const otherGroups = [...groupsInner.slice(0, closedGroupIdx), ...groupsInner.slice(closedGroupIdx + 1)];
    const closedGroup = groupsInner[closedGroupIdx];
    const coverDescs = stackRef.value?.querySelectorAll(".stack-cover__desc");
    const closedCat = closedGroup?.querySelector(".stack-cover__category");

    if (otherGroups.length) {
      tl.fromTo(otherGroups, { yPercent: 120 }, { yPercent: 0, duration: 0.9, stagger: 0.1, ease: "power4.out", clearProps: "yPercent,transform" }, 0);
    }
    if (heroTitleRef.value) tl.fromTo(heroTitleRef.value, { y: "2rem", opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, clearProps: "all" }, 0);
    if (heroDescRef.value) tl.fromTo(heroDescRef.value, { y: "2rem", opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, clearProps: "all" }, 0.4);
    if (closedCat) tl.from(closedCat, { opacity: 0, duration: 0.45, clearProps: "opacity" }, 0.4);
    if (coverDescs?.length) tl.from(coverDescs, { opacity: 0, duration: 0.45, clearProps: "opacity" }, 0.9);
  } else {
    initialFolderClose.value = false;
    const tl = $gsap.timeline({ defaults: { ease: "power4.out" } });
    if (stackRef.value) {
      tl.fromTo(stackRef.value, { yPercent: -50 }, { yPercent: 0, clearProps: "transform" }, 0);
      const groupEls = stackRef.value.querySelectorAll(".stack-group");
      if (groupEls.length) {
        tl.fromTo(
          groupEls,
          { yPercent: 200, scale: 1.75 },
          { yPercent: 0, scale: 1, duration: 0.5, stagger: 0.015, clearProps: "scale,transform" },
          0
        );
      }
    }
    const wordMasks = heroTitleRef.value?.querySelectorAll(".hero-word-mask");
    if (wordMasks?.length) {
      wordMasks.forEach((wordEl, idx) => {
        const chars = wordEl.querySelectorAll(".hero-char");
        tl.fromTo(
          chars,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, clearProps: "transform,opacity" },
          0.4 + idx * 0.12
        );
      });
    }
    if (heroDescRef.value) {
      tl.fromTo(heroDescRef.value, { y: "2rem", opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, clearProps: "transform,opacity" }, 0.9);
    }
  }
});
</script>
