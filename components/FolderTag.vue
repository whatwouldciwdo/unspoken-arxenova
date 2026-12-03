<template>
  <div
    class="tag"
    :class="{ 'is-visible': visible, 'is-compact-row': compact }"
    :aria-hidden="visible ? 'false' : 'true'"
    :style="{ '--v6f758720': textColor, '--f1cdd82a': bgColor }"
    data-v-62db4139
  >
    <svg
      v-if="visible"
      class="tag__side tag__start"
      viewBox="0 0 62 44"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      data-v-62db4139
      data-v-94de6103
    >
      <path :d="TAG_SIDE_PATH" fill="currentColor" data-v-94de6103 />
    </svg>
    <div v-else class="tag__side-dummy tag__start" data-v-62db4139 data-v-94de6103 />

    <div class="tag__middle" data-v-62db4139>
      <span class="tag__label" data-v-62db4139>
        <span class="tag__text">{{ label }}</span>
        <svg
          v-if="showLock && locked"
          class="tag__lock is-locked"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="11" width="16" height="10" rx="2.5" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <svg
          v-else-if="showLock"
          class="tag__lock is-unlocked"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="11" width="16" height="10" rx="2.5" />
          <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
        </svg>
      </span>
    </div>

    <svg
      v-if="visible"
      class="tag__side tag__end"
      viewBox="0 0 62 44"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      data-v-62db4139
      data-v-94de6103
    >
      <path :d="TAG_SIDE_PATH" fill="currentColor" data-v-94de6103 />
    </svg>
    <div v-else class="tag__side-dummy tag__end" data-v-62db4139 data-v-94de6103 />
  </div>
</template>

<script setup lang="ts">
import { TAG_SIDE_PATH } from "~/utils/mosbyHelpers";

defineProps<{
  label: string;
  textColor: string;
  bgColor: string;
  visible: boolean;
  showLock?: boolean;
  locked?: boolean;
  compact?: boolean;
}>();
</script>
