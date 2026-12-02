<template>
  <div class="cipher-access">
    <div class="cipher-access__head">
      <span class="cipher-access__eyebrow">
        {{ locale === "de" ? "ARCHIVZUGANG — SEQUENZPRÜFUNG" : "ARCHIVE ACCESS — SEQUENCE VERIFICATION" }}
      </span>
      <span class="cipher-access__counter">
        {{ String(activeCount).padStart(2, "0") }} / {{ String(totalSlots).padStart(2, "0") }}
        {{ locale === "de" ? "AKTIV" : "ACTIVE" }}
      </span>
    </div>

    <form class="cipher-access__form" :class="{ 'is-shaking': isShaking }" @submit.prevent="submitCode">
      <input
        v-model="inputCode"
        type="text"
        class="cipher-access__input"
        autocomplete="off"
        spellcheck="false"
        :placeholder="locale === 'de' ? 'Sequenz eingeben (z. B. _ _ _)' : 'Enter sequence (e.g. _ _ _)'"
        :aria-label="locale === 'de' ? 'Geheimcode eingeben' : 'Enter cipher sequence'"
      />
      <button type="submit" class="cipher-access__submit" :disabled="checking || !inputCode.trim()">
        {{
          checking
            ? locale === "de"
              ? "PRÜFE..."
              : "CHECKING..."
            : locale === "de"
              ? "ENTSIEGELN"
              : "UNSEAL"
        }}
      </button>
    </form>

    <p v-if="errorMsg" class="cipher-access__error" role="alert">{{ errorMsg }}</p>

    <div v-if="unlockedEntries.length" class="cipher-access__unlocked">
      <button
        v-for="entry in unlockedEntries"
        :key="entry.id || entry.code"
        type="button"
        class="cipher-chip"
        @click="openModal(entry)"
      >
        <span class="cipher-chip__stamp">✓ {{ entry.code }}</span>
        <span class="cipher-chip__label">{{ localizedEntry(entry, "title") }}</span>
      </button>
    </div>

    <Teleport to="body">
      <div
        class="cipher-modal"
        :class="{ 'is-open': Boolean(activeEntry) }"
        :aria-hidden="!activeEntry ? 'true' : 'false'"
      >
        <div class="cipher-modal__backdrop" @click="closeModal" />
        <div v-if="activeEntry" ref="sheetModalRef" class="cipher-modal__sheet" data-lenis-prevent>
          <div class="cipher-modal__grain" aria-hidden="true" />

          <div class="cipher-modal__top">
            <div class="cipher-modal__stamp-wrap">
              <span class="cipher-modal__stamp">
                {{ locale === "de" ? "ENTSIEGELT" : "UNSEALED" }} · {{ activeEntry.refLabel || `REF. ${activeEntry.code}` }}
              </span>
              <span v-if="localizedEntry(activeEntry, 'sourceFolder')" class="cipher-modal__source">
                {{ locale === "de" ? "Aus:" : "From:" }} {{ localizedEntry(activeEntry, "sourceFolder") }}
              </span>
            </div>
            <button
              type="button"
              class="cipher-modal__close"
              :aria-label="locale === 'de' ? 'Schließen' : 'Close'"
              @click="closeModal"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="1.2rem" height="1.2rem" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"
                />
              </svg>
            </button>
          </div>

          <h2 class="cipher-modal__title">{{ localizedEntry(activeEntry, "title") }}</h2>
          <p v-if="localizedEntry(activeEntry, 'subtitle')" class="cipher-modal__subtitle">
            {{ localizedEntry(activeEntry, "subtitle") }}
          </p>

          <figure v-if="activeEntry.image" class="cipher-modal__media">
            <img :src="activeEntry.image" :alt="localizedEntry(activeEntry, 'title')" />
          </figure>

          <div v-if="activeEntry.audioSrc" class="cipher-modal__audio">
            <audio :src="activeEntry.audioSrc" controls preload="metadata" />
          </div>

          <div class="cipher-modal__body rich-text" v-html="localizedEntry(activeEntry, 'bodyHtml')" />

          <div class="cipher-modal__footer">
            <span class="cipher-modal__sig">DZUL'S FILES — ARCHIVE REGISTER</span>
            <button type="button" class="cipher-modal__seal-btn" @click="closeModal">
              {{ locale === "de" ? "Wieder versiegeln" : "Seal again" }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  slug: string;
  activeCount: number;
  totalSlots: number;
}>();

const { locale } = useLocale();
const inputCode = ref("");
const checking = ref(false);
const errorMsg = ref("");
const isShaking = ref(false);
const activeEntry = ref<any>(null);
const unlockedEntries = ref<any[]>([]);
const sheetModalRef = ref<HTMLElement | null>(null);

function localizedEntry(entry: any, field: string) {
  if (!entry) return "";
  if (locale.value === "de" && entry?.translations?.de?.[field]) {
    return entry.translations.de[field];
  }
  return entry[field] || "";
}

function triggerShake() {
  isShaking.value = false;
  requestAnimationFrame(() => {
    isShaking.value = true;
    setTimeout(() => {
      isShaking.value = false;
    }, 420);
  });
}

function openModal(entry: any) {
  activeEntry.value = entry;
  const { $lenis, $gsap } = useNuxtApp() as any;
  $lenis?.stop?.();
  nextTick(() => {
    if ($gsap && sheetModalRef.value) {
      $gsap.fromTo(
        sheetModalRef.value,
        { y: 26, opacity: 0, scale: 0.985 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "power3.out", clearProps: "transform" }
      );
    }
  });
}

function closeModal() {
  activeEntry.value = null;
  const { $lenis } = useNuxtApp() as any;
  $lenis?.start?.();
}

async function submitCode() {
  const code = inputCode.value.trim();
  if (!code || checking.value) return;
  checking.value = true;
  errorMsg.value = "";
  try {
    const res = await $fetch<{ ok: boolean; entry?: any }>("/api/cipher/unlock", {
      method: "POST",
      body: { slug: props.slug, code },
    });
    if (res?.ok && res.entry) {
      inputCode.value = "";
      const exists = unlockedEntries.value.some((e) => e.code === res.entry.code);
      if (!exists) unlockedEntries.value.push(res.entry);
      if (import.meta.client) {
        try {
          sessionStorage.setItem(`cipher-unlocked-${props.slug}`, JSON.stringify(unlockedEntries.value));
        } catch {}
      }
      openModal(res.entry);
    } else {
      errorMsg.value =
        locale.value === "de"
          ? "Kein Eintrag entspricht dieser Folge."
          : "No record matches that sequence.";
      triggerShake();
    }
  } catch {
    errorMsg.value =
      locale.value === "de"
        ? "Prüfung fehlgeschlagen. Bitte erneut versuchen."
        : "Verification failed. Please try again.";
    triggerShake();
  } finally {
    checking.value = false;
  }
}

onMounted(() => {
  try {
    const saved = sessionStorage.getItem(`cipher-unlocked-${props.slug}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) unlockedEntries.value = parsed;
    }
  } catch {}
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && activeEntry.value) closeModal();
  };
  window.addEventListener("keydown", onKey);
  onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKey);
    if (activeEntry.value) {
      const { $lenis } = useNuxtApp() as any;
      $lenis?.start?.();
    }
  });
});
</script>

<style scoped>
.cipher-access {
  margin-top: 1.85rem;
  padding-top: 1.2rem;
  border-top: 1px solid #100f0a;
  color: #191919;
  position: relative;
  z-index: 6;
}
.cipher-access__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(25, 25, 25, 0.72);
}
.cipher-access__counter {
  color: #57333e;
  font-weight: 700;
}
.cipher-access__form {
  display: flex;
  align-items: stretch;
  gap: 0.75rem;
}
.cipher-access__form.is-shaking {
  animation: cipherShake 0.36s ease;
}
@keyframes cipherShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-3px); }
}
.cipher-access__input {
  flex: 1 1 auto;
  min-width: 0;
  background: transparent;
  border: none;
  border-bottom: 1.5px solid #100f0a;
  padding: 0.55rem 0.25rem;
  font-family: "IBM Plex Mono", monospace;
  font-size: 1rem;
  letter-spacing: 0.18em;
  color: #100f0a;
  outline: none;
  transition: border-color 0.2s ease;
}
.cipher-access__input::placeholder {
  letter-spacing: 0.04em;
  font-size: 0.85rem;
  color: rgba(25, 25, 25, 0.42);
}
.cipher-access__input:focus {
  border-bottom-color: #57333e;
}
.cipher-access__submit {
  flex-shrink: 0;
  background: #191919;
  color: #efe7cf;
  border: 1px solid #191919;
  border-radius: 3px;
  padding: 0.55rem 1.35rem;
  font-family: "Founders Grotesk", sans-serif;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
}
.cipher-access__submit:hover:not(:disabled) {
  background: #57333e;
  border-color: #57333e;
}
.cipher-access__submit:disabled {
  opacity: 0.42;
  cursor: default;
}
.cipher-access__error {
  margin: 0.6rem 0 0;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.78rem;
  color: #57333e;
}
.cipher-access__unlocked {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.9rem;
}
.cipher-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.75rem;
  background: rgba(87, 51, 62, 0.09);
  border: 1px solid rgba(87, 51, 62, 0.38);
  border-radius: 3px;
  color: #191919;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.75rem;
  cursor: pointer;
  transition: background 0.2s ease;
}
.cipher-chip:hover {
  background: rgba(87, 51, 62, 0.18);
}
.cipher-chip__stamp {
  font-weight: 700;
  color: #57333e;
  letter-spacing: 0.06em;
}

/* Declassified Dossier Modal */
.cipher-modal {
  position: fixed;
  inset: 0;
  z-index: 2100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.33, 1, 0.68, 1);
}
.cipher-modal.is-open {
  opacity: 1;
  pointer-events: auto;
}
.cipher-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(16, 14, 13, 0.86);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
}
.cipher-modal__sheet {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 44rem;
  max-height: 86vh;
  overflow-y: auto;
  background: #fffcf9;
  color: #191919;
  border-radius: 4px;
  border-top: 5px solid #57333e;
  padding: 2.4rem 2.6rem 2rem;
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55);
  box-sizing: border-box;
}
.cipher-modal__grain {
  position: absolute;
  inset: 0;
  background-image: url(/images/avif/sheet_overlay.avif);
  background-size: 100%;
  mix-blend-mode: exclusion;
  opacity: 0.22;
  pointer-events: none;
}
.cipher-modal__top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  margin-bottom: 1.4rem;
  border-bottom: 1px solid rgba(25, 25, 25, 0.18);
}
.cipher-modal__stamp-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}
.cipher-modal__stamp {
  display: inline-block;
  padding: 0.22rem 0.6rem;
  border: 1.5px solid #57333e;
  color: #57333e;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  border-radius: 2px;
}
.cipher-modal__source {
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.75rem;
  color: rgba(25, 25, 25, 0.58);
}
.cipher-modal__close {
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  border: 1px solid rgba(25, 25, 25, 0.22);
  background: transparent;
  color: #191919;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.cipher-modal__close:hover {
  background: #191919;
  color: #fffcf9;
}
.cipher-modal__title {
  position: relative;
  z-index: 2;
  font-family: "Founders Grotesk", sans-serif;
  font-size: clamp(2rem, 3.8vw, 2.85rem);
  font-weight: 700;
  line-height: 0.96;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #100f0a;
  margin: 0 0 0.5rem;
}
.cipher-modal__subtitle {
  position: relative;
  z-index: 2;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.82rem;
  color: #906455;
  margin: 0 0 1.65rem;
}
.cipher-modal__media {
  position: relative;
  z-index: 2;
  margin: 0 0 1.5rem;
}
.cipher-modal__media img {
  width: 100%;
  max-height: 22rem;
  object-fit: cover;
  border-radius: 3px;
  display: block;
}
.cipher-modal__audio {
  position: relative;
  z-index: 2;
  margin: 0 0 1.5rem;
}
.cipher-modal__audio audio {
  width: 100%;
}
.cipher-modal__body {
  position: relative;
  z-index: 2;
  font-family: Signifier, serif;
  font-size: 1.08rem;
  line-height: 1.72;
  color: #191919;
}
.cipher-modal__body :deep(p) {
  margin: 0 0 1.15rem;
}
.cipher-modal__body :deep(p:not(:first-child)) {
  text-indent: 2rem;
}
.cipher-modal__footer {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 2rem;
  padding-top: 1.1rem;
  border-top: 1px solid rgba(25, 25, 25, 0.18);
}
.cipher-modal__sig {
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  color: rgba(25, 25, 25, 0.5);
}
.cipher-modal__seal-btn {
  background: transparent;
  border: 1px solid #191919;
  border-radius: 3px;
  padding: 0.45rem 1rem;
  font-family: "Founders Grotesk", sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #191919;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.cipher-modal__seal-btn:hover {
  background: #191919;
  color: #fffcf9;
}
@media (max-width: 640px) {
  .cipher-access__form {
    flex-direction: column;
  }
  .cipher-modal {
    padding: 0.85rem;
  }
  .cipher-modal__sheet {
    padding: 1.5rem 1.25rem;
  }
}
</style>
