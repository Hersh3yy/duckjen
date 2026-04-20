<script setup lang="ts">
interface Props {
  variant?: 'info' | 'success' | 'warning' | 'danger' | 'neutral'
}

withDefaults(defineProps<Props>(), {
  variant: 'neutral',
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
    :class="{
      'bg-blue-50 text-blue-700': variant === 'info',
      'bg-emerald-50 text-emerald-700': variant === 'success',
      'bg-amber-50 text-amber-700': variant === 'warning',
      'bg-red-50 text-red-700': variant === 'danger',
      'bg-gray-100 text-gray-600': variant === 'neutral',
    }"
  >
    <slot />
  </span>
</template>
