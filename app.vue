<template>
  <div class="__app" :class="{ 'is-loading': isLoading }">
    <TheHeader v-if="!isAdminRoute" />
    <NuxtPage :page-key="(r) => r.fullPath" />
    <LightboxPopup />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { fetchSiteData } = useSiteData();
const { setLocale } = useLocale();
const transitionMode = useTransitionMode();
await useAsyncData("site-data-init", () => fetchSiteData());

const isLoading = ref(true);
const isAdminRoute = computed(() => route.path.startsWith("/admin"));

onMounted(() => {
  const savedLang = localStorage.getItem("mosby-locale");
  if (savedLang === "de") {
    setLocale("de", { animate: false });
  }
  requestAnimationFrame(() => {
    isLoading.value = false;
  });
});

watch(
  () => route.fullPath,
  () => {
    if (import.meta.client) {
      const { $lenis } = useNuxtApp();
      if (transitionMode.value !== "about-to-case") {
        ($lenis as any)?.scrollTo?.(0, { force: true, immediate: true });
      }
      nextTick(() => ($lenis as any)?.resize?.());
    }
  }
);
</script>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.35s cubic-bezier(0.33, 1, 0.68, 1), transform 0.4s cubic-bezier(0.33, 1, 0.68, 1);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(2vh);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-2vh);
}
</style>
