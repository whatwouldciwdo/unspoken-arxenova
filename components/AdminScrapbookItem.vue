<template>
  <div class="sb-child" :class="{ 'sb-child--nested': nested }">
    <div class="sb-child__head">
      <div class="sb-child__type">{{ friendlyType }}</div>
      <button type="button" class="admin-btn admin-btn--danger admin-btn--sm" @click="$emit('remove')">
        Remove
      </button>
    </div>

    <!-- NOTE -->
    <template v-if="item.type === 'content-note'">
      <div class="form-row form-row--3">
        <label class="field">
          <span>Note title</span>
          <input v-model="textObj.name" class="admin-input" />
        </label>
        <label class="field">
          <span>Year / label</span>
          <input v-model="textObj.year" class="admin-input" />
        </label>
        <label class="field">
          <span>Text color</span>
          <select v-model="item.textColor" class="admin-input">
            <option value="dark">Black text (light paper)</option>
            <option value="light">White text (dark paper)</option>
          </select>
        </label>
      </div>
      <label class="field">
        <span>Paper color</span>
        <div class="color-field">
          <input v-model="item.bgColor" type="color" class="color-picker" />
          <input v-model="item.bgColor" class="admin-input" />
        </div>
        <div class="palette-swatches" title="Antique Pages palette">
          <button
            v-for="sw in ANTIQUE_PALETTE"
            :key="sw.hex"
            type="button"
            class="palette-swatch"
            :class="{ active: item.bgColor?.toUpperCase() === sw.hex }"
            :style="{ background: sw.hex }"
            :title="`${sw.name} (${sw.hex})`"
            @click="applyNoteSwatch(sw)"
          />
        </div>
      </label>
      <label class="field">
        <span>Note text</span>
        <textarea v-model="textObj.descHtml" class="admin-textarea" rows="3" />
      </label>
    </template>

    <!-- PHOTO -->
    <template v-else-if="item.type === 'content-photo'">
      <div class="upload-row">
        <input v-model="item.image" class="admin-input" placeholder="Photo URL or /uploads/..." />
        <label class="admin-btn upload-btn">
          Upload photo
          <input type="file" accept="image/*" hidden @change="uploadFile($event, (url) => (item.image = url))" />
        </label>
      </div>
      <div v-if="item.image" class="sb-preview-row">
        <img :src="item.image" class="thumb-preview" />
        <div class="sb-preview-meta">
          <label class="sb-checkbox">
            <input v-model="item.decorative" type="checkbox" />
            <span>Decorative only (disable zoom popup)</span>
          </label>
          <button
            v-if="item.imageMask"
            type="button"
            class="admin-btn admin-btn--sm"
            @click="item.imageMask = ''"
          >
            Remove shape mask
          </button>
        </div>
      </div>
      <div v-if="!item.decorative" class="form-row" style="margin-top:0.65rem;">
        <label class="field">
          <span>Lightbox caption ({{ language === 'en' ? 'English' : 'Deutsch' }})</span>
          <input v-model="popupDesc" class="admin-input" placeholder="Photo description on click (optional)" />
        </label>
        <label class="field">
          <span>Source / credit</span>
          <input v-model="popupSource" class="admin-input" placeholder="e.g. Personal archive" />
        </label>
      </div>
    </template>

    <!-- STACK (NESTED PHOTOS / NOTES / PDF) -->
    <template v-else-if="item.type === 'content-stack'">
      <div class="stack-editor-bar">
        <span class="admin-sub" style="margin:0;">
          Stacked items pinned together ({{ (item.photos || []).length }}) — replace or edit each item below:
        </span>
        <div class="editor-actions">
          <button type="button" class="admin-btn admin-btn--sm" @click="addStackChild('content-photo')">+ Photo</button>
          <button type="button" class="admin-btn admin-btn--sm" @click="addStackChild('content-note')">+ Note</button>
        </div>
      </div>
      <div class="stack-children">
        <AdminScrapbookItem
          v-for="(child, cIdx) in item.photos || []"
          :key="child.id || cIdx"
          :item="child"
          :language="language"
          :upload-file="uploadFile"
          :notify="notify"
          :nested="true"
          @remove="item.photos.splice(cIdx, 1)"
        />
      </div>
    </template>

    <!-- VIDEO -->
    <template v-else-if="item.type === 'content-video'">
      <div class="form-row">
        <label class="field">
          <span>Video title</span>
          <input v-model="textObj.title" class="admin-input" />
        </label>
        <label class="field">
          <span>Subtitle / caption</span>
          <input v-model="textObj.descHtml" class="admin-input" placeholder="e.g. Song / Artist" />
        </label>
      </div>
      <label class="field">
        <span>Link YouTube / Vimeo Embed</span>
        <input v-model="item.embed" class="admin-input" placeholder="https://youtu.be/..." />
      </label>
      <div class="upload-row">
        <input v-model="item.thumbnail" class="admin-input" placeholder="Thumbnail URL" />
        <button type="button" class="admin-btn" @click="applyYoutubeThumb">YouTube cover</button>
        <label class="admin-btn upload-btn">
          Upload Thumb
          <input type="file" accept="image/*" hidden @change="uploadFile($event, (url) => setVideoThumb(url))" />
        </label>
      </div>
      <img v-if="item.thumbnail" :src="item.thumbnail" class="thumb-preview" />
      <div class="form-row" style="margin-top:0.65rem;">
        <label class="field">
          <span>Lightbox caption ({{ language === 'en' ? 'English' : 'Deutsch' }})</span>
          <input v-model="popupDesc" class="admin-input" placeholder="Optional note in video popup" />
        </label>
        <label class="field">
          <span>Source</span>
          <input v-model="popupSource" class="admin-input" placeholder="e.g. YouTube" />
        </label>
      </div>
    </template>

    <!-- PDF DOCUMENT -->
    <template v-else-if="item.type === 'content-pdf'">
      <div class="upload-row">
        <input v-model="item.image" class="admin-input" placeholder="Cover image URL or /uploads/..." />
        <label class="admin-btn upload-btn">
          Upload cover
          <input type="file" accept="image/*" hidden @change="uploadFile($event, (url) => (item.image = url))" />
        </label>
      </div>
      <img v-if="item.image" :src="item.image" class="thumb-preview" />
      <div class="upload-row" style="margin-top:0.65rem;">
        <input v-model="item.pdfLink" class="admin-input" placeholder="PDF link URL or /uploads/...pdf" />
        <label class="admin-btn upload-btn">
          Upload PDF
          <input type="file" accept=".pdf,application/pdf" hidden @change="uploadFile($event, (url) => (item.pdfLink = url))" />
        </label>
      </div>
      <div class="form-row" style="margin-top:0.65rem;">
        <label class="field">
          <span>Document description ({{ language === 'en' ? 'English' : 'Deutsch' }})</span>
          <input v-model="textObj.desc" class="admin-input" placeholder="Document caption" />
        </label>
        <label class="field">
          <span>Source</span>
          <input v-model="pdfSource" class="admin-input" placeholder="e.g. Personal Archive" />
        </label>
      </div>
    </template>

    <!-- FILM REEL (VIDEO POPUP) -->
    <template v-else-if="item.type === 'content-film-reel'">
      <label class="field">
        <span>Film reel video link (YouTube / Vimeo)</span>
        <input v-model="item.embed" class="admin-input" placeholder="https://youtu.be/..." />
      </label>
      <div class="form-row">
        <label class="field">
          <span>Lightbox caption ({{ language === 'en' ? 'English' : 'Deutsch' }})</span>
          <input v-model="popupDesc" class="admin-input" placeholder="Caption shown when film reel is clicked" />
        </label>
        <label class="field">
          <span>Source</span>
          <input v-model="popupSource" class="admin-input" placeholder="e.g. YouTube" />
        </label>
      </div>
    </template>

    <!-- AUDIO -->
    <template v-else-if="item.type === 'content-audio'">
      <div class="form-row">
        <label class="field">
          <span>Audio / voice note title</span>
          <input v-model="textObj.title" class="admin-input" />
        </label>
        <label class="field">
          <span>Subtitle</span>
          <input v-model="textObj.caption" class="admin-input" />
        </label>
      </div>
      <div class="upload-row">
        <input v-model="item.audioSrc" class="admin-input" placeholder="/uploads/... (mp3/m4a/wav)" />
        <label class="admin-btn upload-btn">
          Upload Audio
          <input type="file" accept="audio/*" hidden @change="uploadFile($event, (url) => (item.audioSrc = url))" />
        </label>
      </div>
    </template>

    <!-- DECORATIVE STATIONERY (PAPERCLIP / RULER) -->
    <template v-else>
      <p class="admin-sub" style="margin:0;">
        Decorative stationery element ({{ item.type }}) — kept automatically, or click Remove above to delete it.
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  item: any;
  language: "en" | "de";
  uploadFile: (e: Event, onUrl: (url: string) => void) => void;
  notify: (msg: string) => void;
  nested?: boolean;
}>();

defineEmits<{ (e: "remove"): void }>();

const ANTIQUE_PALETTE = [
  { name: "Antique Burgundy", hex: "#57333E", theme: "light" },
  { name: "Antique Umber", hex: "#906455", theme: "light" },
  { name: "Antique Kraft", hex: "#D3BB95", theme: "dark" },
  { name: "Antique Parchment", hex: "#EFE7CF", theme: "dark" },
  { name: "Antique Slate", hex: "#77989C", theme: "dark" },
];

const friendlyType = computed(() => {
  const map: Record<string, string> = {
    "content-photo": "Photo",
    "content-note": "Sticky Note",
    "content-stack": "Pinned Stack",
    "content-video": "Video Card",
    "content-pdf": "PDF Document",
    "content-film-reel": "Film Reel (Video)",
    "content-audio": "Audio / Voice Note",
    "content-paperclip": "Paperclip (Decorative)",
    "content-ruler": "Ruler (Decorative)",
  };
  return map[props.item?.type] || props.item?.type || "Item";
});

const textObj = computed(() => {
  if (props.language === "en") return props.item;
  props.item.translations ??= {};
  return (props.item.translations.de ??= {});
});

function getPopupTarget(create = false) {
  if (!props.item.popup) {
    if (!create) return null;
    props.item.popup = { title: "", desc: "", source: "" };
  }
  if (props.language === "en") return props.item.popup;
  if (!props.item.popup.translations) {
    if (!create) return null;
    props.item.popup.translations = {};
  }
  if (!props.item.popup.translations.de) {
    if (!create) return null;
    props.item.popup.translations.de = {};
  }
  return props.item.popup.translations.de;
}

const popupDesc = computed({
  get() {
    const t = getPopupTarget(false);
    return t?.desc ?? "";
  },
  set(val: string) {
    const t = getPopupTarget(true);
    if (t) t.desc = val;
  },
});

const popupSource = computed({
  get() {
    const t = getPopupTarget(false);
    const src = t?.source ?? props.item.popup?.source ?? "";
    if (Array.isArray(src)) {
      return src.map((s: any) => (typeof s === "string" ? s : s?.text || s?.link || "")).filter(Boolean).join(", ");
    }
    return String(src);
  },
  set(val: string) {
    const t = getPopupTarget(true);
    if (t) t.source = val;
  },
});

const pdfSource = computed({
  get() {
    const src = props.item.source;
    if (!src) return "";
    if (Array.isArray(src)) {
      return src.map((s: any) => (typeof s === "string" ? s : s?.text || s?.link || "")).filter(Boolean).join(", ");
    }
    return String(src);
  },
  set(val: string) {
    props.item.source = val;
  },
});

function applyNoteSwatch(sw: { hex: string; theme: string }) {
  props.item.bgColor = sw.hex;
  props.item.textColor = sw.theme;
}

function setVideoThumb(url: string) {
  props.item.thumbnail = url;
  props.item.thumbnailTransforms = {
    positionX: "0",
    positionY: "0",
    xReversed: false,
    yReversed: false,
    width: "100",
    rotation: "0",
    transformOrigin: "center",
  };
}

function applyYoutubeThumb() {
  const raw = String(props.item?.embed || "");
  const m = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (!m) {
    props.notify("Paste a valid YouTube link first.");
    return;
  }
  setVideoThumb(`https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`);
  props.notify("YouTube cover applied.");
}

function addStackChild(type: "content-photo" | "content-note") {
  props.item.photos ??= [];
  const child: any = {
    id: `stk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    type,
    draggable: false,
    transforms: { positionX: "0", positionY: "0", xReversed: false, yReversed: false, width: "100", rotation: "0", transformOrigin: "center" },
  };
  if (type === "content-photo") {
    Object.assign(child, { image: "", alt: "", decorative: false, imageMask: "", popup: { title: "", desc: "", source: "" } });
  } else {
    Object.assign(child, { name: "Note", year: "2026", descHtml: "<p>Write a note here...</p>", bgColor: "#EFE7CF", textColor: "dark", size: "m", mask: "0", marks: "1" });
  }
  props.item.photos.push(child);
}
</script>

<style scoped>
.sb-child {
  border-top: 1px dashed rgba(255, 255, 255, 0.14);
  padding-top: 0.85rem;
  margin-top: 0.85rem;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.sb-child__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.65rem;
}
.sb-child__type {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #ffe927;
  text-transform: uppercase;
}
.sb-child--nested {
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 0.9rem;
  margin-top: 0.7rem;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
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
  margin-bottom: 0.85rem;
  min-width: 0;
}
.field > span {
  font-size: 12px;
  opacity: 0.72;
}
.admin-input,
.admin-textarea {
  background: #121212;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  color: #fff;
  padding: 0.6rem 0.75rem;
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
.palette-swatches {
  display: flex;
  gap: 0.45rem;
  margin-top: 0.45rem;
  flex-wrap: wrap;
}
.palette-swatch {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease, border-color 0.15s ease;
}
.palette-swatch:hover {
  transform: scale(1.1);
  border-color: #fff;
}
.palette-swatch.active {
  border-color: #ffe927;
  box-shadow: 0 0 0 1px #ffe927;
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
  background: #0d0d0d;
}
.admin-btn {
  background: #2a2a2a;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 0.5rem 0.9rem;
  border-radius: 8px;
  cursor: pointer;
  text-decoration: none;
  font-family: inherit;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}
.admin-btn:hover {
  background: #363636;
}
.admin-btn--danger {
  background: #7f1d1d;
  border-color: #991b1b;
}
.admin-btn--danger:hover {
  background: #991b1b;
}
.admin-btn--sm {
  padding: 0.3rem 0.65rem;
  font-size: 12px;
}
.admin-sub {
  opacity: 0.7;
  font-size: 12px;
  line-height: 1.5;
}
.editor-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.stack-editor-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
  min-width: 0;
}
.stack-children {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  max-width: 100%;
}
.sb-preview-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.85rem;
  margin-top: 0.55rem;
  min-width: 0;
  max-width: 100%;
}
.sb-preview-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.25rem;
  min-width: 0;
  flex: 1 1 180px;
}
.sb-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.78);
  cursor: pointer;
}
</style>
