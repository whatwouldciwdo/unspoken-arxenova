<template>
  <div class="admin-wrap">
    <div v-if="!authenticated" class="admin-login">
      <div class="admin-card">
        <p class="admin-eyebrow">ARCHIVE CMS</p>
        <h1 class="admin-title">Admin Login</h1>
        <p class="admin-sub">Sign in to edit stories, organize folders, and manage archive media.</p>
        <form class="admin-form" @submit.prevent="doLogin">
          <input
            v-model="password"
            type="password"
            class="admin-input"
            placeholder="Admin password"
            required
          />
          <p v-if="loginError" class="admin-error">{{ loginError }}</p>
          <button type="submit" class="admin-btn admin-btn--primary" :disabled="busy">
            {{ busy ? "Checking..." : "Sign in" }}
          </button>
        </form>
        <NuxtLink to="/" class="admin-back">← Back to the archive</NuxtLink>
      </div>
    </div>

    <div v-else class="admin-shell">
      <header class="admin-topbar">
        <div class="admin-topbar__left">
          <span class="admin-logo">ARCHIVE ADMIN</span>
          <NuxtLink to="/" target="_blank" class="admin-pill">View archive ↗</NuxtLink>
        </div>
        <div class="admin-topbar__right">
          <span v-if="toast" class="admin-toast">{{ toast }}</span>
          <button type="button" class="admin-pill" @click="doLogout">Logout</button>
        </div>
      </header>

      <nav class="admin-tabs">
        <button :class="{ active: tab === 'cases' }" @click="tab = 'cases'">Story folders</button>
        <button :class="{ active: tab === 'home' }" @click="tab = 'home'">Home & categories</button>
        <button :class="{ active: tab === 'about' }" @click="tab = 'about'">About page</button>
      </nav>

      <section v-if="tab === 'cases' && db" class="admin-grid">
        <aside class="admin-sidebar">
          <button type="button" class="admin-btn admin-btn--primary" style="width:100%;margin-bottom:0.6rem;" @click="createNewFolder">
            + New folder
          </button>
          <div class="blur-bulk-bar">
            <button
              type="button"
              class="admin-btn admin-btn--sm"
              :disabled="busy || !editingCase"
              title="Blur semua folder kecuali folder yang sedang dipilih"
              @click="bulkBlur('only-unblur')"
            >
              Blur lainnya
            </button>
            <button
              type="button"
              class="admin-btn admin-btn--sm"
              :disabled="busy"
              title="Buka blur semua folder"
              @click="bulkBlur('unblur-all')"
            >
              Buka semua
            </button>
          </div>
          <div class="folder-list">
            <div
              v-for="c in allCases"
              :key="c.slug"
              class="folder-item"
              :class="{ active: selectedSlug === c.slug, 'is-blurred-row': c.blurred }"
              role="button"
              tabindex="0"
              @click="selectCase(c.slug)"
              @keydown.enter="selectCase(c.slug)"
            >
              <span class="folder-dot" :style="{ background: c.color }" />
              <span class="folder-name">{{ c.name }}</span>
              <button
                type="button"
                class="blur-switch blur-switch--sm"
                role="switch"
                :aria-checked="Boolean(c.blurred)"
                :title="c.blurred ? 'Blur ON — klik untuk buka' : 'Blur OFF — klik untuk blur'"
                @click.stop="toggleCaseBlur(c)"
              >
                <span class="blur-switch__thumb" />
              </button>
            </div>
          </div>
        </aside>

        <div v-if="editingCase" class="admin-editor">
          <div class="editor-head">
            <h2>{{ editingCase.name || "New folder" }}</h2>
            <div class="editor-actions">
              <NuxtLink :to="`/cases/${editingCase.slug}`" target="_blank" class="admin-btn">Preview ↗</NuxtLink>
              <button type="button" class="admin-btn admin-btn--danger" @click="deleteCurrentCase">Delete</button>
              <button type="button" class="admin-btn admin-btn--primary" :disabled="busy" @click="saveCurrentCase">
                {{ busy ? "Saving..." : "Save folder" }}
              </button>
            </div>
          </div>

          <div class="edition-bar" role="group" aria-label="Story language">
            <strong>Story edition</strong>
            <button v-for="edition in editions" :key="edition" class="admin-pill" type="button" :aria-pressed="language === edition" @click="language = edition">{{ edition === 'en' ? 'English' : 'Deutsch' }}</button>
          </div>
          <p class="admin-sub">Edit the {{ language === 'en' ? 'English' : 'German' }} text. Both editions save together. Media, layout and folder settings are shared.</p>

          <div class="blur-banner" :class="{ 'is-on': editingCase.blurred }">
            <div class="blur-banner__info">
              <strong>Blur / Sealed Mode — {{ editingCase.blurred ? "ON" : "OFF" }}</strong>
              <span>
                {{
                  editingCase.blurred
                    ? "Folder & isinya diblur untuk pengunjung (mode draft / terkunci)."
                    : "Folder terbuka penuh dan bisa dibaca pengunjung."
                }}
              </span>
            </div>
            <button
              type="button"
              class="blur-switch"
              role="switch"
              :aria-checked="Boolean(editingCase.blurred)"
              :disabled="busy"
              @click="toggleCurrentBlur"
            >
              <span class="blur-switch__thumb" />
            </button>
          </div>
          <div class="form-row">
            <label class="field">
              <span>Story title / folder name</span>
              <input v-model="storyText.name" class="admin-input" placeholder="A night in Jakarta" />
            </label>
            <label class="field">
              <span>Slug URL (/cases/...)</span>
              <input v-model="editingCase.slug" class="admin-input" placeholder="a-night-in-jakarta" />
            </label>
          </div>

          <div class="form-row form-row--3">
            <label class="field">
              <span>Group / category</span>
              <select v-model="editingGroupId" class="admin-input">
                <option v-for="g in db.siteConfig.groups" :key="g.id" :value="g.id">
                  {{ g.category }}
                </option>
              </select>
            </label>
            <label class="field">
              <span>Folder color</span>
              <div class="color-field">
                <input v-model="editingCase.color" type="color" class="color-picker" />
                <input v-model="editingCase.color" class="admin-input" />
              </div>
              <div class="palette-swatches" title="Antique Pages palette">
                <button
                  v-for="sw in ANTIQUE_PALETTE"
                  :key="sw.hex"
                  type="button"
                  class="palette-swatch"
                  :class="{ active: editingCase.color?.toUpperCase() === sw.hex }"
                  :style="{ background: sw.hex }"
                  :title="`${sw.name} (${sw.hex})`"
                  @click="applyFolderSwatch(sw)"
                />
              </div>
            </label>
            <label class="field">
              <span>Tab text color</span>
              <select v-model="editingCase.theme" class="admin-input">
                <option value="light">White text (dark folder)</option>
                <option value="dark">Black text (light folder)</option>
              </select>
            </label>
          </div>

          <hr class="admin-sep" />
          <h3 class="section-label">Story sheet</h3>

          <div class="form-row">
            <label class="field">
              <span>First detail label (e.g. Date)</span>
              <input v-model="storyText.sheet.bornLabel" class="admin-input" placeholder="Born:" />
            </label>
            <label class="field">
              <span>First detail</span>
              <input v-model="storyText.sheet.born" class="admin-input" placeholder="e.g. 12 December 2026" />
            </label>
          </div>

          <div class="form-row">
            <label class="field">
              <span>Second detail label (e.g. Location)</span>
              <input v-model="storyText.sheet.diedLabel" class="admin-input" placeholder="Died:" />
            </label>
            <label class="field">
              <span>Second detail (optional)</span>
              <input v-model="storyText.sheet.died" class="admin-input" placeholder="e.g. Heavy rain, cold coffee" />
            </label>
          </div>

          <div class="field">
            <span>Cover photograph</span>
            <div class="upload-row">
              <input v-model="editingCase.sheet.photo" class="admin-input" placeholder="/uploads/... or image URL" />
              <label class="admin-btn upload-btn">
                Upload photo
                <input type="file" accept="image/*" hidden @change="uploadToTarget($event, (url) => (editingCase.sheet.photo = url))" />
              </label>
            </div>
            <img v-if="editingCase.sheet.photo" :src="editingCase.sheet.photo" class="thumb-preview" />
          </div>

          <label class="field">
            <span>Story body (HTML / paragraphs)</span>
            <textarea v-model="storyText.sheet.descHtml" class="admin-textarea" rows="8" placeholder="<p>Write your story here...</p>" />
          </label>

          <hr class="admin-sep" />
          <div class="editor-head" style="margin-bottom:0.75rem;">
            <h3 class="section-label" style="margin:0;">Cipher Vault (Secret Codes)</h3>
            <div class="editor-actions">
              <button type="button" class="admin-btn" @click="addVaultEntry">+ Add secret code</button>
            </div>
          </div>
          <div v-if="editingCase.vault && editingCase.vault.length" class="sb-list" style="margin-bottom:1rem;">
            <label class="field" style="max-width:220px;">
              <span>Total index slots</span>
              <input v-model.number="editingCase.vaultSlots" type="number" min="1" class="admin-input" placeholder="7" />
            </label>
            <div v-for="(entry, vIdx) in editingCase.vault" :key="entry.id || vIdx" class="sb-card">
              <div class="sb-card__head">
                <strong>Code #{{ vIdx + 1 }} — {{ entry.code || "Untitled" }}</strong>
                <button type="button" class="admin-btn admin-btn--danger admin-btn--sm" @click="editingCase.vault.splice(vIdx, 1)">
                  Delete code
                </button>
              </div>
              <div class="form-row form-row--3">
                <label class="field">
                  <span>Secret code</span>
                  <input v-model="entry.code" class="admin-input" placeholder="031" />
                </label>
                <label class="field">
                  <span>Stamp ref label</span>
                  <input v-model="entry.refLabel" class="admin-input" placeholder="REF. 031" />
                </label>
                <label class="field">
                  <span>Source folder ({{ language === 'en' ? 'EN' : 'DE' }})</span>
                  <input v-model="itemText(entry).sourceFolder" class="admin-input" placeholder="The Dimmed Spark" />
                </label>
              </div>
              <div class="form-row">
                <label class="field">
                  <span>Unlocked title ({{ language === 'en' ? 'EN' : 'DE' }})</span>
                  <input v-model="itemText(entry).title" class="admin-input" />
                </label>
                <label class="field">
                  <span>Subtitle ({{ language === 'en' ? 'EN' : 'DE' }})</span>
                  <input v-model="itemText(entry).subtitle" class="admin-input" />
                </label>
              </div>
              <label class="field">
                <span>Unlocked secret story (HTML, {{ language === 'en' ? 'EN' : 'DE' }})</span>
                <textarea v-model="itemText(entry).bodyHtml" class="admin-textarea" rows="6" />
              </label>
              <div class="form-row">
                <div class="field">
                  <span>Attached photo (optional)</span>
                  <div class="upload-row">
                    <input v-model="entry.image" class="admin-input" placeholder="/uploads/... (optional)" />
                    <label class="admin-btn upload-btn">
                      Upload
                      <input type="file" accept="image/*" hidden @change="uploadToTarget($event, (url) => (entry.image = url))" />
                    </label>
                  </div>
                  <img v-if="entry.image" :src="entry.image" class="thumb-preview" />
                </div>
                <div class="field">
                  <span>Attached audio (optional)</span>
                  <div class="upload-row">
                    <input v-model="entry.audioSrc" class="admin-input" placeholder="/uploads/...mp3 (optional)" />
                    <label class="admin-btn upload-btn">
                      Upload Audio
                      <input type="file" accept="audio/*" hidden @change="uploadToTarget($event, (url) => (entry.audioSrc = url))" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p v-else class="admin-sub" style="margin-bottom:0.5rem;">
            No secret codes attached to this folder. Click "+ Add secret code" to enable the archival verification form on this folder's Story Sheet.
          </p>

          <hr class="admin-sep" />
          <div class="editor-head" style="margin-bottom:0.75rem;">
            <h3 class="section-label" style="margin:0;">Scrapbook (notes, photos, audio, video)</h3>
            <div class="editor-actions">
              <button type="button" class="admin-btn" @click="addScrapbookItem('content-note')">+ Note</button>
              <button type="button" class="admin-btn" @click="addScrapbookItem('content-photo')">+ Photo</button>
              <button type="button" class="admin-btn" @click="addScrapbookItem('content-audio')">+ Audio</button>
              <button type="button" class="admin-btn" @click="addScrapbookItem('content-video')">+ Video</button>
            </div>
          </div>

          <div class="sb-list">
            <div v-for="(sb, sbIdx) in editingCase.scrapbook" :key="sb.id || sbIdx" class="sb-card">
              <div class="sb-card__head">
                <strong>
                  Block #{{ sbIdx + 1 }}{{ sb.name ? ` — ${sb.name}` : "" }}
                  <span style="opacity:0.55;font-weight:400;">(X: {{ sb.transforms?.positionX || 0 }}%, Y: {{ sb.transforms?.positionY || 0 }}%)</span>
                </strong>
                <button type="button" class="admin-btn admin-btn--danger admin-btn--sm" @click="editingCase.scrapbook.splice(sbIdx, 1)">
                  Delete block
                </button>
              </div>
              <div class="form-row">
                <label class="field">
                  <span>Position X (%)</span>
                  <input v-model="sb.transforms.positionX" type="number" class="admin-input" />
                </label>
                <label class="field">
                  <span>Position Y (%)</span>
                  <input v-model="sb.transforms.positionY" type="number" class="admin-input" />
                </label>
              </div>

              <AdminScrapbookItem
                v-for="(item, iIdx) in sb.items"
                :key="item.id || iIdx"
                :item="item"
                :language="language"
                :upload-file="uploadToTarget"
                :notify="showToast"
                @remove="sb.items.splice(iIdx, 1)"
              />
            </div>
          </div>
        </div>
      </section>

      <section v-if="tab === 'home' && db" class="admin-editor" style="max-width:900px;margin:0 auto;">
        <div class="editor-head">
          <h2>Home & folder settings</h2>
          <button type="button" class="admin-btn admin-btn--primary" :disabled="busy" @click="saveSiteAndAbout">
            {{ busy ? "Saving..." : "Save changes" }}
          </button>
        </div>

        <div class="edition-bar" role="group" aria-label="Home language">
          <strong>Home edition</strong>
          <button v-for="edition in editions" :key="edition" class="admin-pill" type="button" :aria-pressed="language === edition" @click="language = edition">{{ edition === 'en' ? 'English' : 'Deutsch' }}</button>
        </div>
        <p class="admin-sub">Edit the {{ language === 'en' ? 'English' : 'German' }} homepage text. Both editions save together.</p>

        <label class="field">
          <span>Header wordmark</span>
          <input v-model="db.siteConfig.logoText" class="admin-input" placeholder="Dzul's Files" />
        </label>
        <label class="field">
          <span>Browser title (SEO)</span>
          <input v-model="itemText(db.siteConfig.seo).title" class="admin-input" />
        </label>
        <label class="field">
          <span>Hero heading</span>
          <input v-model="itemText(db.siteConfig.hero).title" class="admin-input" />
        </label>
        <label class="field">
          <span>Hero description</span>
          <textarea v-model="itemText(db.siteConfig.hero).descHtml" class="admin-textarea" rows="3" />
        </label>
        <div class="form-row">
          <label class="field">
            <span>Footer year</span>
            <input v-model="db.siteConfig.footer.year" class="admin-input" />
          </label>
          <label class="field">
            <span>Footer credit (HTML)</span>
            <input v-model="itemText(db.siteConfig.footer).creditHtml" class="admin-input" placeholder="Crafted with 🤍 by ..." />
          </label>
        </div>

        <hr class="admin-sep" />
        <h3 class="section-label">Homepage folder groups</h3>
        <div v-for="(grp, idx) in db.siteConfig.groups" :key="grp.id" class="sb-card" style="margin-bottom:1rem;">
          <label class="field">
            <span>Category name #{{ idx + 1 }}</span>
            <input v-model="itemText(grp).category" class="admin-input" />
          </label>
          <label class="field">
            <span>Category description</span>
            <textarea v-model="itemText(grp).descHtml" class="admin-textarea" rows="2" />
          </label>
        </div>
      </section>

      <section v-if="tab === 'about' && db" class="admin-editor" style="max-width:900px;margin:0 auto;">
        <div class="editor-head">
          <h2>About page</h2>
          <button type="button" class="admin-btn admin-btn--primary" :disabled="busy" @click="saveSiteAndAbout">
            {{ busy ? "Saving..." : "Save About page" }}
          </button>
        </div>

        <div class="edition-bar" role="group" aria-label="About language">
          <strong>About edition</strong>
          <button v-for="edition in editions" :key="edition" class="admin-pill" type="button" :aria-pressed="language === edition" @click="language = edition">{{ edition === 'en' ? 'English' : 'Deutsch' }}</button>
        </div>
        <p class="admin-sub">Edit the {{ language === 'en' ? 'English' : 'German' }} About content. Both editions save together.</p>

        <label class="field">
          <span>About heading</span>
          <input v-model="itemText(db.aboutData).title" class="admin-input" />
        </label>
        <label class="field">
          <span>About text (HTML / paragraphs)</span>
          <textarea v-model="itemText(db.aboutData).descHtml" class="admin-textarea" rows="12" />
        </label>

        <hr class="admin-sep" />
        <div class="editor-head" style="margin-bottom:0.75rem;">
          <h3 class="section-label" style="margin:0;">About photo gallery</h3>
          <button type="button" class="admin-btn" @click="addAboutPhoto">+ Add photo</button>
        </div>
        <div v-for="(item, idx) in db.aboutData.gallery" :key="item.id || idx" class="sb-card" style="margin-bottom:1rem;">
          <div class="sb-card__head">
            <strong>Photo #{{ idx + 1 }}</strong>
            <button type="button" class="admin-btn admin-btn--danger admin-btn--sm" @click="db.aboutData.gallery.splice(idx, 1)">
              Delete
            </button>
          </div>
          <div class="upload-row">
            <input v-model="item.image" class="admin-input" placeholder="Photo URL or path" />
            <label class="admin-btn upload-btn">
              Upload
              <input type="file" accept="image/*" hidden @change="uploadToTarget($event, (url) => (item.image = url))" />
            </label>
          </div>
          <img v-if="item.image" :src="item.image" class="thumb-preview" />
          <label class="field" style="margin-top:0.5rem;">
            <span>Caption ({{ language === 'en' ? 'English' : 'Deutsch' }})</span>
            <input v-model="itemText(item).captionHtml" class="admin-input" />
          </label>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { fetchSiteData } = useSiteData();
const authenticated = ref(false);
const password = ref("");
const loginError = ref("");
const busy = ref(false);
const toast = ref("");
const tab = ref<"cases" | "home" | "about">("cases");

const db = ref<any>(null);
const selectedSlug = ref("");
const editingCase = ref<any>(null);
const editingGroupId = ref("");
const editions = ['en', 'de'] as const;
const language = ref<'en' | 'de'>('en');
const { deMap, loadDeTranslations } = useLocale();

watch([language, editingCase, tab], async ([edition, story], _, onCleanup) => {
  if (edition !== 'de') return;
  let active = true;
  onCleanup(() => { active = false; });
  await loadDeTranslations();
  if (!active) return;

  function fill(source: any, target: any, keys: string[]) {
    for (const key of keys) {
      const original = source?.[key];
      if ((target[key] === undefined || target[key] === '') && typeof original === 'string' && Object.hasOwn(deMap.value, original)) {
        target[key] = deMap.value[original];
      }
    }
  }

  if (story) {
    const german = itemText(story);
    fill(story, german, ['name']);
    fill(story.sheet, german.sheet ??= {}, ['bornLabel', 'born', 'diedLabel', 'died', 'descHtml']);
    const fillItem = (item: any) => {
      if (['content-note', 'content-video', 'content-audio', 'content-pdf'].includes(item.type)) {
        fill(item, itemText(item), ['name', 'year', 'title', 'caption', 'descHtml', 'desc']);
      }
      if (item.popup && typeof item.popup.desc === 'string') {
        item.popup.translations ??= {};
        item.popup.translations.de ??= {};
        fill(item.popup, item.popup.translations.de, ['title', 'desc']);
      }
      if (item.type === 'content-stack') {
        for (const child of item.photos || []) fillItem(child);
      }
    };
    for (const block of story.scrapbook || []) {
      for (const item of block.items || []) fillItem(item);
    }
  }

  if (db.value?.siteConfig) {
    fill(db.value.siteConfig.seo, itemText(db.value.siteConfig.seo), ['title']);
    fill(db.value.siteConfig.hero, itemText(db.value.siteConfig.hero), ['title', 'descHtml']);
    for (const grp of db.value.siteConfig.groups || []) {
      fill(grp, itemText(grp), ['category', 'descHtml']);
    }
  }

  if (db.value?.aboutData) {
    fill(db.value.aboutData, itemText(db.value.aboutData), ['title', 'descHtml']);
    for (const item of db.value.aboutData.gallery || []) {
      fill(item, itemText(item), ['captionHtml']);
    }
  }
});
function itemText(item: any) {
  if (language.value === 'en') return item;
  item.translations ??= {};
  return item.translations.de ??= {};
}
const storyText = computed(() => {
  const text = itemText(editingCase.value);
  text.sheet ??= {};
  return text;
});

useHead({ title: "Admin Dashboard — Archive CMS" });

function showToast(msg: string) {
  toast.value = msg;
  setTimeout(() => {
    if (toast.value === msg) toast.value = "";
  }, 3000);
}

const allCases = computed(() => Object.values(db.value?.casesData || {}) as any[]);

async function loadAll() {
  const res = await $fetch<any>("/api/admin/db");
  db.value = JSON.parse(JSON.stringify(res));
  if (!selectedSlug.value && allCases.value.length) {
    selectCase(allCases.value[0].slug);
  }
}

function addVaultEntry() {
  if (!editingCase.value) return;
  if (!Array.isArray(editingCase.value.vault)) editingCase.value.vault = [];
  if (!editingCase.value.vaultSlots) editingCase.value.vaultSlots = 7;
  editingCase.value.vault.push({
    id: `vault-${Date.now().toString(36)}`,
    code: "",
    refLabel: "",
    sourceFolder: "",
    title: "",
    subtitle: "",
    bodyHtml: "<p></p>",
    image: "",
    audioSrc: "",
    translations: { de: {} },
  });
}

function selectCase(slug: string) {
  selectedSlug.value = slug;
  const src = db.value?.casesData?.[slug];
  if (!src) return;
  editingCase.value = JSON.parse(JSON.stringify(src));
  if (!editingCase.value.sheet) editingCase.value.sheet = {};
  if (!editingCase.value.scrapbook) editingCase.value.scrapbook = [];
  editingCase.value.scrapbook.forEach((sb: any) => {
    if (!sb.transforms) sb.transforms = { positionX: "10", positionY: "20" };
  });
  const grp = (db.value?.siteConfig?.groups || []).find((g: any) => g.caseSlugs.includes(slug));
  editingGroupId.value = grp?.id || db.value?.siteConfig?.groups?.[0]?.id || "";
}

const ANTIQUE_PALETTE = [
  { name: "Antique Burgundy", hex: "#57333E", theme: "light" },
  { name: "Antique Umber", hex: "#906455", theme: "light" },
  { name: "Antique Kraft", hex: "#D3BB95", theme: "dark" },
  { name: "Antique Parchment", hex: "#EFE7CF", theme: "dark" },
  { name: "Antique Slate", hex: "#77989C", theme: "dark" },
];

function applyFolderSwatch(sw: { hex: string; theme: string }) {
  if (!editingCase.value) return;
  editingCase.value.color = sw.hex;
  editingCase.value.theme = sw.theme;
}

function createNewFolder() {
  language.value = 'en';
  const slug = `story-${Date.now().toString(36)}`;
  editingCase.value = {
    slug,
    name: "Untitled story",
    seoTitle: "Untitled story",
    color: "#57333E",
    theme: "light",
    bottomOffsetLg: "30",
    bottomOffsetMd: "30",
    bottomOffsetSm: "30",
    sheet: {
      bornLabel: "Date:",
      born: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      diedLabel: "Mood:",
      died: "",
      descHtml: "<p>Write your story here...</p>",
      photo: "",
      paperclips: [],
    },
    scrapbook: [],
  };
  selectedSlug.value = slug;
  editingGroupId.value = db.value?.siteConfig?.groups?.[0]?.id || "";
}

function addScrapbookItem(type: string) {
  if (!editingCase.value) return;
  const id = `item-${Date.now().toString(36)}`;
  const child: any = {
    id,
    type,
    draggable: true,
    transforms: { width: "80", positionX: "10", positionY: "10", rotation: "1", zIndex: "1" },
  };
  if (type === "content-note") {
    Object.assign(child, { name: "Note", year: "2026", descHtml: "<p>Write a note here...</p>", bgColor: "#FFDE7A", textColor: "dark", size: "m", mask: "0", marks: "1" });
  } else if (type === "content-photo") {
    Object.assign(child, { image: "", alt: "", popup: null });
  } else if (type === "content-audio") {
    Object.assign(child, { title: "Voice Note", caption: "Personal recording", descHtml: "", bgColor: "#79B2EF", textColor: "dark", audioSrc: "" });
  } else if (type === "content-video") {
    Object.assign(child, { title: "Video", descHtml: "", embed: "", thumbnail: "" });
  }

  editingCase.value.scrapbook.push({
    id: `sb-${Date.now().toString(36)}`,
    draggable: false,
    transforms: { positionX: "15", positionY: String(Math.min(90, 20 + editingCase.value.scrapbook.length * 15)) },
    items: [child],
  });
}

function addAboutPhoto() {
  db.value.aboutData.gallery.push({
    id: `gal-${Date.now().toString(36)}`,
    image: "",
    alt: "",
    captionHtml: "<p>Photo caption...</p>",
  });
}

async function uploadToTarget(e: Event, setter: (url: string) => void) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  busy.value = true;
  try {
    const fd = new FormData();
    fd.append("file", file);
    const res = await $fetch<{ ok: boolean; url: string }>("/api/admin/upload", { method: "POST", body: fd });
    setter(res.url);
    showToast("File uploaded.");
  } catch (err: any) {
    showToast(err?.data?.statusMessage || "Upload failed.");
  } finally {
    busy.value = false;
    input.value = "";
  }
}

async function toggleCaseBlur(c: any) {
  if (!c?.slug || busy.value) return;
  const next = !c.blurred;
  busy.value = true;
  try {
    const res = await $fetch<any>("/api/admin/blur", {
      method: "POST",
      body: { mode: "single", slug: c.slug, blurred: next },
    });
    db.value = JSON.parse(JSON.stringify(res.db));
    if (editingCase.value?.slug === c.slug) {
      editingCase.value.blurred = next;
    }
    await fetchSiteData(true);
    showToast(next ? `"${c.name}" diblur (ON).` : `"${c.name}" dibuka (OFF).`);
  } catch (err: any) {
    showToast(err?.data?.statusMessage || "Gagal mengubah status blur.");
  } finally {
    busy.value = false;
  }
}

async function toggleCurrentBlur() {
  if (!editingCase.value) return;
  const existsInDb = Boolean(db.value?.casesData?.[editingCase.value.slug]);
  if (!existsInDb) {
    editingCase.value.blurred = !editingCase.value.blurred;
    return;
  }
  await toggleCaseBlur(editingCase.value);
}

async function bulkBlur(mode: "only-unblur" | "unblur-all") {
  if (busy.value) return;
  busy.value = true;
  try {
    const slug = editingCase.value?.slug;
    const res = await $fetch<any>("/api/admin/blur", {
      method: "POST",
      body: { mode, slug },
    });
    db.value = JSON.parse(JSON.stringify(res.db));
    if (editingCase.value?.slug && db.value?.casesData?.[editingCase.value.slug]) {
      editingCase.value.blurred = Boolean(db.value.casesData[editingCase.value.slug].blurred);
    }
    await fetchSiteData(true);
    showToast(
      mode === "only-unblur"
        ? `Semua folder lain diblur — hanya "${editingCase.value?.name}" yang terbuka.`
        : "Blur semua folder dimatikan (OFF)."
    );
  } catch (err: any) {
    showToast(err?.data?.statusMessage || "Gagal mengubah status blur.");
  } finally {
    busy.value = false;
  }
}

async function saveCurrentCase() {
  if (!editingCase.value?.slug) return;
  busy.value = true;
  try {
    editingCase.value.seoTitle = `${editingCase.value.name}—Dzul's Files`;
    const res = await $fetch<any>(`/api/admin/cases/${editingCase.value.slug}`, {
      method: "PUT",
      body: { caseData: editingCase.value, groupId: editingGroupId.value },
    });
    await fetchSiteData(true);
    db.value = JSON.parse(JSON.stringify(res.db));
    selectCase(res.slug);
    showToast("Folder saved.");
  } catch (err: any) {
    showToast(err?.data?.statusMessage || "Could not save changes.");
  } finally {
    busy.value = false;
  }
}

async function deleteCurrentCase() {
  if (!editingCase.value?.slug) return;
  if (!confirm(`Delete folder "${editingCase.value.name}"?`)) return;
  busy.value = true;
  try {
    const res = await $fetch<any>(`/api/admin/cases/${editingCase.value.slug}`, { method: "DELETE" });
    await fetchSiteData(true);
    db.value = JSON.parse(JSON.stringify(res.db));
    selectedSlug.value = "";
    editingCase.value = null;
    if (allCases.value.length) selectCase(allCases.value[0].slug);
    showToast("Folder deleted.");
  } finally {
    busy.value = false;
  }
}

async function saveSiteAndAbout() {
  busy.value = true;
  try {
    await $fetch("/api/admin/site", {
      method: "PUT",
      body: { siteConfig: db.value.siteConfig, aboutData: db.value.aboutData },
    });
    await fetchSiteData(true);
    showToast("Settings saved.");
  } catch (err: any) {
    showToast(err?.data?.statusMessage || "Could not save changes.");
  } finally {
    busy.value = false;
  }
}

async function doLogin() {
  busy.value = true;
  loginError.value = "";
  try {
    await $fetch("/api/admin/login", { method: "POST", body: { password: password.value } });
    authenticated.value = true;
    password.value = "";
    await loadAll();
  } catch {
    loginError.value = "Unable to sign in. Check your password and try again.";
  } finally {
    busy.value = false;
  }
}

async function doLogout() {
  await $fetch("/api/admin/logout", { method: "POST" });
  authenticated.value = false;
}

onMounted(async () => {
  const me = await $fetch<{ authenticated: boolean }>("/api/admin/me");
  authenticated.value = me.authenticated;
  if (me.authenticated) await loadAll();
});
</script>

<style scoped>
.admin-wrap {
  min-height: 100vh;
  width: 100%;
  background: #141414;
  color: #f5f2ed;
  font-family: "IBM Plex Mono", monospace;
  font-size: 14px;
}
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}
.admin-card {
  width: 100%;
  max-width: 420px;
  background: #1e1e1e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 2rem;
}
.admin-eyebrow {
  font-size: 11px;
  letter-spacing: 0.15em;
  opacity: 0.55;
  margin: 0 0 0.5rem;
}
.admin-title {
  font-family: Signifier, serif;
  font-size: 2rem;
  margin: 0 0 0.5rem;
}
.admin-sub {
  opacity: 0.7;
  line-height: 1.5;
  margin: 0 0 1.5rem;
}
.admin-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.admin-back {
  display: inline-block;
  margin-top: 1.25rem;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
}
.admin-error {
  color: #ff6b6b;
  margin: 0;
  font-size: 13px;
}
.admin-shell {
  padding-bottom: 4rem;
}
.admin-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: #191919;
  position: sticky;
  top: 0;
  z-index: 20;
}
.admin-topbar__left,
.admin-topbar__right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.admin-logo {
  font-weight: 700;
  letter-spacing: 0.08em;
}
.admin-pill {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.14);
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  text-decoration: none;
  cursor: pointer;
  font-size: 12px;
}
.admin-toast {
  background: #0c7866;
  color: #fff;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  font-size: 12px;
}
.admin-tabs {
  display: flex;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  overflow-x: auto;
}
.admin-tabs button {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.7);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
}
.admin-tabs button.active {
  background: #ffe927;
  color: #141414;
  border-color: #ffe927;
  font-weight: 700;
}
.admin-grid {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 1.5rem;
  padding: 1.5rem;
  max-width: 1400px;
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
}
@media (max-width: 860px) {
  .admin-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.folder-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}
.folder-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.7rem 0.85rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #1c1c1c;
  color: #fff;
  cursor: pointer;
  text-align: left;
}
.folder-item.active {
  border-color: #ffe927;
  background: #262626;
}
.folder-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}
.admin-editor {
  background: #1b1b1b;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}
.editor-head h2 {
  font-family: Signifier, serif;
  font-size: 1.65rem;
  margin: 0;
}
.editor-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  min-width: 0;
}
.form-row--3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
@media (max-width: 1024px) {
  .form-row--3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .form-row,
  .form-row--3 {
    grid-template-columns: minmax(0, 1fr);
  }
}
.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
  min-width: 0;
}
.field > span {
  font-size: 12px;
  opacity: 0.7;
}
.admin-input,
.admin-textarea {
  background: #121212;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  color: #fff;
  padding: 0.65rem 0.8rem;
  font-family: inherit;
  font-size: 13px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.admin-textarea {
  resize: vertical;
  line-height: 1.5;
}
.color-field {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-width: 0;
}
.color-field .admin-input {
  flex: 1 1 0;
  min-width: 0;
}
.color-picker {
  width: 44px;
  height: 38px;
  flex-shrink: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}
.upload-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  min-width: 0;
}
.upload-row .admin-input {
  flex: 1 1 200px;
  min-width: 0;
}
.upload-btn {
  white-space: nowrap;
}
.thumb-preview {
  width: 160px;
  height: 110px;
  max-width: 100%;
  flex-shrink: 0;
  display: block;
  object-fit: cover;
  border-radius: 6px;
  margin-top: 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.admin-btn {
  background: #2a2a2a;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 0.55rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  text-decoration: none;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.admin-btn--primary {
  background: #ffe927;
  color: #141414;
  border-color: #ffe927;
  font-weight: 700;
}
.admin-btn--danger {
  background: #7f1d1d;
  border-color: #991b1b;
}
.admin-btn--sm {
  padding: 0.3rem 0.65rem;
  font-size: 12px;
}
.admin-sep {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 1.5rem 0;
}
.section-label {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  opacity: 0.8;
  margin: 0 0 1rem;
}
.sb-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}
.sb-card {
  background: #141414;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 1rem;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.sb-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.sb-child {
  border-top: 1px dashed rgba(255, 255, 255, 0.12);
  padding-top: 0.75rem;
  margin-top: 0.75rem;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.sb-child__type {
  font-size: 11px;
  color: #ffe927;
  text-transform: uppercase;
  margin-bottom: 0;
}
.palette-swatches { display:flex; gap:.45rem; margin-top:.45rem; flex-wrap:wrap; }
.palette-swatch { width:24px; height:24px; border-radius:4px; border:2px solid rgba(255,255,255,.25); cursor:pointer; padding:0; transition:transform .15s ease, border-color .15s ease; }
.palette-swatch:hover { transform:scale(1.1); border-color:#fff; }
.palette-swatch.active { border-color:#ffe927; box-shadow:0 0 0 1px #ffe927; }
</style>

<style scoped>
.admin-wrap { background: var(--custom-page-bg, #191919); width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box; }
.admin-logo, .admin-title, .editor-head h2 { font-family: "Founders Grotesk", sans-serif; }
.admin-logo { text-transform: uppercase; letter-spacing: .02em; }
.edition-bar { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; border-top:1px solid currentColor; padding-top:1rem; }
.edition-bar strong { font-size:.8rem; text-transform:uppercase; letter-spacing:.06em; margin-right:auto; }
.edition-bar [aria-pressed="true"] { background:#fdfaf7; color:#191919; }
.blur-bulk-bar { display:grid; grid-template-columns:1fr 1fr; gap:.45rem; margin-bottom:.85rem; }
.folder-name { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.folder-item.is-blurred-row .folder-name { opacity:.55; }
.blur-banner { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.85rem 1rem; margin-bottom:1.15rem; border-radius:8px; background:#141414; border:1px solid rgba(255,255,255,.12); }
.blur-banner.is-on { border-color:rgba(211,187,149,.55); background:rgba(87,51,62,.22); }
.blur-banner__info { display:flex; flex-direction:column; gap:.2rem; min-width:0; }
.blur-banner__info strong { font-size:12px; letter-spacing:.04em; text-transform:uppercase; color:#efe7cf; }
.blur-banner__info span { font-size:12px; opacity:.72; line-height:1.4; }
.blur-switch { position:relative; width:46px; height:26px; border-radius:999px; border:1px solid rgba(255,255,255,.22); background:#2a2a2a; cursor:pointer; flex-shrink:0; padding:0; transition:background .2s ease, border-color .2s ease; }
.blur-switch__thumb { position:absolute; top:2px; left:2px; width:20px; height:20px; border-radius:50%; background:#d4d4d4; transition:transform .2s ease, background .2s ease; }
.blur-switch[aria-checked="true"] { background:#d3bb95; border-color:#d3bb95; }
.blur-switch[aria-checked="true"] .blur-switch__thumb { transform:translateX(20px); background:#191919; }
.blur-switch--sm { width:34px; height:20px; }
.blur-switch--sm .blur-switch__thumb { width:14px; height:14px; }
.blur-switch--sm[aria-checked="true"] .blur-switch__thumb { transform:translateX(14px); }
</style>
