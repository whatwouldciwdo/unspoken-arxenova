<template>
  <div
    v-if="item.type === 'content-note'"
    ref="elRef"
    class="content-note-wrapper"
    :class="{ 'draggable-item': item.draggable }"
    :style="{
      '--v07f35456': item.textColor === 'light' ? '#fff' : '#000',
      '--d8be6b5e': item.bgColor || '#F5E6B3',
      '--v5898e1ab': box.raw.rotation !== undefined && box.raw.rotation !== '' ? `${box.raw.rotation}deg` : `${item.rotation || 0}deg`,
    }"
    v-bind="parentScopeAttr"
    data-v-3c094211
  >
    <div :class="`--size-${item.size || 'm'} --mask-${item.mask || 0} --marks-${item.marks || 0} content-note`" data-v-3c094211>
      <h3 v-if="item.name || item.translations?.de?.name" class="content-note__title heading-4 --upp" data-v-3c094211>
        {{ loc('year') ? `${loc('name')} (${loc('year')})` : loc('name') }}
      </h3>
      <span class="rich-text content-note__desc par-2" data-v-3c094211 v-html="loc('descHtml')" />
      <div class="note-overlay" data-v-3c094211 />
      <div class="note-marks" data-v-3c094211 />
    </div>
  </div>

  <div
    v-else-if="item.type === 'content-photo'"
    ref="elRef"
    class="content-photo"
    :class="{
      'draggable-item': item.draggable,
      decorative: item.decorative,
      masked: Boolean(item.imageMask),
    }"
    :data-has-popup="!item.decorative ? 'true' : undefined"
    :style="{
      '--v7b15e3c9': box.left,
      '--v8cb4055a': box.top,
      '--v300612cc': box.right,
      '--v06a21526': box.bottom,
      '--v2388cfba': box.zIndex,
      '--v2f793b78': box.width,
      '--v0d8df4b0': box.transformOrigin,
      '--v09d0a240': box.rotation,
      '--v1c9957d5': item.maskParams?.left ? `${item.maskParams.left}%` : 'auto',
      '--v71c45072': item.maskParams?.top ? `${item.maskParams.top}%` : 'auto',
      '--v76e8040e': item.maskParams?.right ? `${item.maskParams.right}%` : 'auto',
      '--v4b259679': item.maskParams?.bottom ? `${item.maskParams.bottom}%` : 'auto',
      '--v772e6fb8': item.maskParams?.width ? `${item.maskParams.width}%` : 'auto',
    }"
    v-bind="parentScopeAttr"
    data-v-474a7d3b
    @click.stop="onPhotoClick"
  >
    <img :src="item.image" :alt="item.alt || ''" loading="lazy" data-v-474a7d3b />
    <img v-if="item.imageMask" class="mask" :src="item.imageMask" alt="" loading="lazy" data-v-474a7d3b />
  </div>

  <div
    v-else-if="item.type === 'content-stack'"
    ref="elRef"
    class="content-stack"
    :class="{ 'draggable-item': item.draggable }"
    :style="{
      '--v277861e5': box.left,
      '--c3a56892': box.top,
      '--v702b8804': box.right,
      '--v1a6a5c89': box.bottom,
      '--v414436d6': box.zIndex,
      '--v6f9eb0b0': box.width,
      '--v76becd14': box.transformOrigin,
      '--b3629b48': box.rotation,
    }"
    v-bind="parentScopeAttr"
    data-v-0b9a56f3
  >
    <div class="content-stack__inner" data-v-0b9a56f3>
      <ScrapbookBlock
        v-for="(p, idx) in item.photos || []"
        :key="p.id || idx"
        :item="p"
        :viewport-width="viewportWidth"
        :in-stack="true"
      />
      <ScrapbookBlock
        v-for="(clip, idx) in item.paperclips || []"
        :key="clip.id || idx"
        :item="clip"
        :viewport-width="viewportWidth"
        :in-stack="true"
      />
    </div>
  </div>

  <div
    v-else-if="item.type === 'content-video'"
    ref="elRef"
    class="content-video"
    :class="{
      'draggable-item': item.draggable,
      'content-video--framed': isCustomThumb,
    }"
    :style="{
      '--v25850f22': box.left,
      '--v7130fa4c': box.top,
      '--e919933e': box.right,
      '--v6ffea2f4': box.bottom,
      '--v224aee5a': box.zIndex,
      '--v47987919': box.rotation,
    }"
    v-bind="parentScopeAttr"
    data-v-81f41c7c
    @click.stop="onVideoClick"
  >
    <div v-if="item.thumbnail" class="content-video__thumbnail" :style="videoThumbStyle" data-v-81f41c7c>
      <img :src="item.thumbnail" :alt="loc('title') || item.title || ''" loading="lazy" data-v-81f41c7c />
    </div>
    <div class="content-video__player" data-v-81f41c7c>
      <svg xmlns="http://www.w3.org/2000/svg" class="iconify" style="color:#fff;font-size:2.75rem;" width="1em" height="1em" viewBox="0 0 24 24" data-v-81f41c7c>
        <path fill="currentColor" d="m10.939 14.98l3.836-2.47q.292-.183.292-.508t-.292-.512l-3.837-2.47q-.298-.212-.618-.037t-.32.546v4.942q0 .371.32.546t.618-.036M12.003 21q-1.866 0-3.51-.708q-1.643-.709-2.859-1.924t-1.925-2.856T3 12.003t.709-3.51Q4.417 6.85 5.63 5.634t2.857-1.925T11.997 3t3.51.709q1.643.708 2.859 1.922t1.925 2.857t.709 3.509t-.708 3.51t-1.924 2.859t-2.856 1.925t-3.509.709M12 20q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8" />
      </svg>
      <div class="content-video__info caption" data-v-81f41c7c>
        <strong v-if="loc('title')" data-v-81f41c7c>{{ loc('title') }}</strong>
        <div class="rich-text" data-v-81f41c7c v-html="loc('descHtml')" />
      </div>
      <div class="note-overlay" data-v-81f41c7c />
    </div>
  </div>

  <div
    v-else-if="item.type === 'content-film-reel'"
    ref="elRef"
    class="content-film-reel"
    :class="{ 'draggable-item': item.draggable }"
    title="Play video"
    v-bind="parentScopeAttr"
    data-v-81295a53
    @click.stop="onVideoClick"
  >
    <img class="content-film-reel__image" src="/images/avif/film_reel.avif" alt="Film Reel" data-v-81295a53 />
    <img class="content-film-reel__shadow" src="/images/avif/film_reel_shadow.avif" alt="" data-v-81295a53 />
  </div>

  <div
    v-else-if="item.type === 'content-pdf'"
    ref="elRef"
    class="content-pdf"
    :class="{ 'draggable-item': item.draggable }"
    :style="{
      '--v2fec9a54': box.left,
      '--a6b4ceb4': box.top,
      '--v1983092d': box.right,
      '--v0829958c': box.bottom,
      '--v22c50f87': box.zIndex,
      '--v19c974d7': box.width,
      '--v23782b83': box.transformOrigin,
      '--v2afc22cd': box.rotation,
    }"
    v-bind="parentScopeAttr"
    data-v-23fce06f
    @click.stop="onPdfClick"
  >
    <img :src="item.image" :alt="item.source || 'Document'" loading="lazy" data-v-23fce06f />
  </div>

  <div
    v-else-if="item.type === 'content-audio'"
    ref="elRef"
    class="content-audio"
    :class="{ 'draggable-item': item.draggable }"
    :style="{
      '--v99cf7e0e': box.left,
      '--v164b3a23': box.top,
      '--v9f73812c': box.right,
      '--v3d8ec69d': box.bottom,
      '--v6468a0ea': box.zIndex,
      '--dbfe3120': box.rotation,
      '--a114a69e': item.textColor === 'light' ? '#fff' : '#000',
      '--v63ee77ec': item.bgColor || '#79B2EF',
    }"
    v-bind="parentScopeAttr"
    data-v-5f0098f2
  >
    <div class="content-audio__info" data-v-5f0098f2>
      <div v-if="loc('title')" class="content-audio__title" data-v-5f0098f2>{{ loc('title') }}</div>
      <div v-if="loc('caption')" class="content-audio__caption" data-v-5f0098f2>{{ loc('caption') }}</div>
      <div v-if="loc('descHtml')" class="content-audio__desc" data-v-5f0098f2 v-html="loc('descHtml')" />
    </div>
    <div class="audio-player" data-v-5f0098f2 data-v-cb9d91d8>
      <button type="button" class="audio-player__button" aria-label="Play audio" data-v-cb9d91d8 @click.stop="toggleAudio">
        <svg v-if="!isPlaying" xmlns="http://www.w3.org/2000/svg" style="font-size:1.5rem;" width="1em" height="1em" viewBox="0 0 24 24">
          <path fill="currentColor" d="M8 19V5l11 7z" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" style="font-size:1.5rem;" width="1em" height="1em" viewBox="0 0 24 24">
          <path fill="currentColor" d="M6 19V5h4v14zm8 0V5h4v14z" />
        </svg>
      </button>
      <div ref="wavesRef" class="audio-player__waves" data-v-cb9d91d8 @click.stop="seekAudio">
        <span
          v-for="(h, i) in barHeights"
          :key="i"
          class="audio-player__bar"
          :class="{ 'is-played': i < playedBars }"
          :style="{ height: `${h}%` }"
        />
      </div>
      <span class="audio-player__duration" data-v-cb9d91d8>{{ formattedTime }}</span>
    </div>
    <div class="note-overlay" data-v-5f0098f2 />
  </div>

  <div v-else-if="item.type === 'content-ruler'" class="content-ruler" v-bind="parentScopeAttr" data-v-fe309eb4>
    <img class="content-ruler__image" src="/images/avif/ruler.avif" alt="Ruler" data-v-fe309eb4 />
  </div>

  <div
    v-else-if="item.type === 'content-paperclip'"
    class="content-paperclip"
    :style="{
      '--v5d103575': item.color || 'black',
      '--e130e096': box.left,
      '--v67b923e7': box.top,
      '--v5de0c82e': box.right,
      '--v43455659': box.bottom,
      '--v6a1f30a6': box.zIndex,
      '--v0452782c': box.rotation,
    }"
    v-bind="parentScopeAttr"
    data-v-a197f297
  >
    <svg
      v-if="item.variant === 'full'"
      class="paperclip-full"
      viewBox="0 0 27 119"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-v-a197f297
      data-v-5c035c7e
    >
      <path d="M6.07566 41.2136L6.54471 92.5805C6.5831 96.7849 8.75324 103.607 12.6652 105.148C18.4425 107.424 19.2992 98.314 19.4108 92.1056L20.809 14.2625C20.9243 7.84149 17.9926 1.08318 11.5708 1.12736C5.20542 1.17115 1.9815 7.56937 1.93352 13.9347C1.59947 58.2519 -0.17395 97.5992 2.92809 107.458C6.26416 118.061 20.5413 121.357 23.626 110.501C26.7107 99.645 24.338 73.1576 24.7038 43.2007" stroke="currentColor" stroke-width="2.25426" />
    </svg>
    <svg v-else class="paperclip" viewBox="0 0 24 107" fill="none" xmlns="http://www.w3.org/2000/svg" data-v-a197f297 data-v-a6016b79>
      <path d="M2.05513 5.28193C4.21232 2.09502 7.8614 0.000174314 11.9995 3.55316e-05C18.6269 3.55316e-05 23.9995 5.37279 23.9996 12.0001L24.0003 95.0002C24.0003 101.628 18.6275 107 12.0002 107C5.37279 107 0.00010339 101.628 0.00010339 95.0002L0.00010339 42.905H1.99989L1.99989 95.0002C1.99989 100.523 6.47735 105.001 12.0002 105.001C17.5229 105 22.0005 100.523 22.0005 95.0002L21.9998 12.0001C21.9997 6.47745 17.5229 2.00066 12.0002 2.00051C8.34976 2.00051 5.15651 3.95666 3.41065 6.87775L2.05513 5.28193Z" fill="currentColor" data-v-a6016b79 />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computeBoxTransform, resolveResponsiveTransform } from "~/utils/mosbyHelpers";

const props = withDefaults(
  defineProps<{ item: any; viewportWidth: number; inStack?: boolean; inSheet?: boolean }>(),
  { inStack: false, inSheet: false }
);

const { openLightbox } = useLightbox();
const { locale, tr } = useLocale();
const elRef = ref<HTMLElement | null>(null);

function loc(field: string) {
  if (locale.value === "de" && props.item?.translations?.de?.[field]) {
    return props.item.translations.de[field];
  }
  return tr(props.item?.[field] || "");
}
const justDragged = ref(false);

const parentScopeAttr = computed(() => {
  if (props.inSheet) return { "data-v-f4477a96": "" };
  if (props.inStack) return { "data-v-0b9a56f3": "" };
  return { "data-v-65d971b8": "" };
});

const box = computed(() => {
  const defW = props.item.type === "content-stack" ? "80%" : props.item.type === "content-pdf" ? "75%" : "100%";
  return computeBoxTransform(props.item.transforms, props.viewportWidth, defW);
});

const isCustomThumb = computed(() => {
  const src = String(props.item?.thumbnail || "");
  return Boolean(src) && !src.includes("a.storyblok.com");
});

const videoThumbStyle = computed(() => {
  if (isCustomThumb.value) return {};
  const tt = resolveResponsiveTransform(props.item.thumbnailTransforms, props.viewportWidth);
  if (!tt || (!tt.width && !tt.positionX && !tt.positionY && !tt.rotation)) return {};
  return {
    width: tt.width ? `${tt.width}%` : undefined,
    transform: `translate(${tt.positionX || 0}%, ${tt.positionY || 0}%) rotate(${tt.rotation || 0}deg)`,
  };
});

function resolveLocalizedPopup(rawPopup: any) {
  if (!rawPopup) return rawPopup;
  const deP = rawPopup?.translations?.de;
  if (locale.value === "de" && deP) {
    return {
      ...rawPopup,
      title: deP.title || rawPopup.title,
      desc: deP.desc || rawPopup.desc,
      source: deP.source || rawPopup.source,
    };
  }
  return rawPopup;
}

function onPhotoClick() {
  if (justDragged.value || props.item.decorative) return;
  openLightbox({ kind: "photo", image: props.item.image, alt: props.item.alt, popup: resolveLocalizedPopup(props.item.popup) });
}
function onVideoClick() {
  if (justDragged.value) return;
  openLightbox({
    kind: "video",
    embed: props.item.embed,
    title: loc("title") || props.item.title,
    popup: resolveLocalizedPopup(props.item.popup) || { desc: loc("descHtml") || props.item.descHtml },
  });
}
function onPdfClick() {
  if (justDragged.value) return;
  openLightbox({
    kind: "pdf",
    image: props.item.image,
    pdfLink: props.item.pdfLink,
    popup: resolveLocalizedPopup(props.item.popup) || { desc: loc("desc") || props.item.desc, source: props.item.source },
  });
}

const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const wavesRef = ref<HTMLElement | null>(null);
const barHeights = Array.from({ length: 36 }, (_, i) =>
  25 + Math.round(Math.abs(Math.sin(i * 0.75 + 1.2) * Math.cos(i * 0.35)) * 75)
);
const playedBars = computed(() => (duration.value ? Math.round((currentTime.value / duration.value) * barHeights.length) : 0));
const formattedTime = computed(() => {
  const sec = isPlaying.value ? currentTime.value : duration.value || 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
});

let audio: HTMLAudioElement | null = null;
function toggleAudio() {
  if (!props.item.audioSrc) return;
  if (!audio) {
    audio = new Audio(props.item.audioSrc);
    audio.addEventListener("loadedmetadata", () => (duration.value = audio?.duration || 0));
    audio.addEventListener("timeupdate", () => (currentTime.value = audio?.currentTime || 0));
    audio.addEventListener("ended", () => (isPlaying.value = false));
  }
  if (audio.paused) {
    audio.play().catch(() => {});
    isPlaying.value = true;
  } else {
    audio.pause();
    isPlaying.value = false;
  }
}
function seekAudio(e: MouseEvent) {
  if (!audio || !audio.duration || !wavesRef.value) return;
  const rect = wavesRef.value.getBoundingClientRect();
  audio.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * audio.duration;
}

onMounted(() => {
  const el = elRef.value;
  if (!el || !props.item.draggable) return;
  let sx = 0, sy = 0, cx = 0, cy = 0, dragging = false, moved = false;

  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement)?.closest("button, a, .audio-player")) return;
    dragging = true;
    moved = false;
    sx = e.clientX - cx;
    sy = e.clientY - cy;
    el.classList.add("is-dragging");
    el.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const nx = e.clientX - sx;
    const ny = e.clientY - sy;
    if (Math.hypot(nx - cx, ny - cy) > 4) moved = true;
    cx = nx;
    cy = ny;
    el.style.translate = `${cx}px ${cy}px`;
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("is-dragging");
    el.releasePointerCapture?.(e.pointerId);
    if (moved) {
      justDragged.value = true;
      setTimeout(() => (justDragged.value = false), 120);
    }
  };

  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  onBeforeUnmount(() => {
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
  });
});

onBeforeUnmount(() => {
  if (audio) {
    audio.pause();
    audio.src = "";
  }
});
</script>
