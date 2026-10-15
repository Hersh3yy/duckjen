<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="2"
    class="h-5 w-5"
    :class="uiClass"
  >
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M9 5l7 7-7 7"
    />
  </svg>
</template>

<script setup lang="ts">
interface Props {
  uiClass?: string
}

withDefaults(defineProps<Props>(), {
  uiClass: '',
})
</script>
