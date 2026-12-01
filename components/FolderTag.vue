<template>
  <div
    class="tag"
    :class="{ 'is-visible': visible }"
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
      <span data-v-62db4139>{{ label }}</span>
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
}>();
</script>
