<template>
  <Teleport to="body">
    <div class="mosby-popup" :class="{ 'is-open': isOpen }">
      <div class="mosby-popup__bg" @click="closeLightbox" />
      <button type="button" class="mosby-popup__close" aria-label="Close" @click="closeLightbox">
        <svg xmlns="http://www.w3.org/2000/svg" width="1.25em" height="1.25em" viewBox="0 0 24 24">
          <path fill="currentColor" d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z" />
        </svg>
      </button>
      <div v-if="payload" class="mosby-popup__main">
        <div class="mosby-popup__view">
          <iframe
            v-if="payload.kind === 'video' && payload.embed"
            :src="toEmbedUrl(payload.embed)"
            allow="autoplay; fullscreen; picture-in-picture"
            allowfullscreen
          />
          <img v-else-if="payload.image" :src="payload.image" :alt="payload.alt || ''" />
        </div>
        <div v-if="hasSidebar" class="mosby-popup__sidebar">
          <h3 v-if="payload.popup?.title || payload.title" style="font-size:1.35rem;margin:0;">
            {{ tr(payload.popup?.title || payload.title) }}
          </h3>
          <div v-if="payload.popup?.desc" class="mosby-popup__sidebar-desc" v-html="tr(payload.popup.desc)" />
          <div v-if="formattedSource" class="mosby-popup__sidebar-source">
            {{ t("popup.source") }} {{ formattedSource }}
          </div>
          <a
            v-if="payload.pdfLink"
            class="mosby-popup__sidebar-link"
            :href="payload.pdfLink"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t("popup.openPdf") }}
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { toEmbedUrl } from "~/utils/mosbyHelpers";

const { isOpen, payload, closeLightbox } = useLightbox();
const { t, tr } = useLocale();
const formattedSource = computed(() => {
  const src = payload.value?.popup?.source;
  if (!src) return "";
  if (Array.isArray(src)) {
    return src.map((s: any) => (typeof s === "string" ? s : s?.text || s?.link || "")).filter(Boolean).join(", ");
  }
  return String(src);
});
const hasSidebar = computed(
  () => Boolean(payload.value?.popup?.title || payload.value?.title || payload.value?.popup?.desc || formattedSource.value || payload.value?.pdfLink)
);

onMounted(() => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeLightbox();
  };
  window.addEventListener("keydown", onKey);
  onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
});
</script>
