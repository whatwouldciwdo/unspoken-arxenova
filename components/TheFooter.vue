<template>
  <div class="the-footer" data-v-6315b3c1 data-v-f982321c>
    <div class="the-footer__wind-roses" data-v-f982321c>
      <div
        v-for="(rose, idx) in footer.windRoses || []"
        :key="idx"
        ref="roseRefs"
        class="wind-rose"
        :class="{ '--hide-on-mobile': rose.hideOnMobile }"
        data-v-f982321c
        data-v-81333f4e
      >
        <img
          :src="rose.image"
          :alt="rose.alt || 'Wind rose'"
          :style="{ transform: `rotate(${angles[idx] || 0}deg)` }"
          data-v-81333f4e
        />
      </div>
    </div>
    <div class="the-footer__bottom" data-v-f982321c>
      <img class="the-footer__scale" :src="footer.scaleImage || '/images/scale.svg'" alt="Scale" data-v-f982321c />
      <span class="the-footer__year" data-v-f982321c>© {{ footer.year || '2026' }}</span>
      <a
        class="the-footer__signature"
        :href="footer.studioUrl || 'https://arxenovasocial.com'"
        target="_blank"
        rel="noopener noreferrer"
        style="align-items:center;gap:0.55rem;"
        data-v-f982321c
      >
        <span class="rich-text" style="display:inline-flex;align-items:center;line-height:1;" data-v-f982321c>
          <p
            style="margin:0;line-height:1;"
            v-html="locale === 'de' ? (footer.translations?.de?.creditHtml || t('footer.credit')) : (footer.creditHtml || t('footer.credit'))"
          />
        </span>
        <img
          :src="footer.studioLogo || '/images/arxenovasocial-logo.webp'"
          alt="Arxenovasocial"
          style="height:1.35rem;width:auto;display:block;object-fit:contain;transform:translateY(1px);"
          data-v-f982321c
        />
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ footer: any }>();
const { locale, t } = useLocale();
const roseRefs = ref<HTMLElement[]>([]);
const angles = ref<number[]>([]);

onMounted(() => {
  const onMouseMove = (e: MouseEvent) => {
    roseRefs.value.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      angles.value[idx] = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 45;
    });
  };
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  onBeforeUnmount(() => window.removeEventListener("mousemove", onMouseMove));
});
</script>
