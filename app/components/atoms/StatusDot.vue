<script setup lang="ts">
interface Props {
  status: 'idle' | 'saving' | 'saved' | 'error'
}

defineProps<Props>()
</script>

<template>
  <span class="inline-flex items-center gap-1.5 text-xs">
    <span
      class="h-2 w-2 rounded-full"
      :class="{
        'bg-gray-300': status === 'idle',
        'bg-amber-400 animate-pulse': status === 'saving',
        'bg-emerald-500': status === 'saved',
        'bg-red-500': status === 'error',
      }"
    />
    <span
      class="text-gray-500"
      :class="{
        'text-amber-600': status === 'saving',
        'text-emerald-600': status === 'saved',
        'text-red-600': status === 'error',
      }"
    >
      {{ status === 'idle' ? '' : status === 'saving' ? 'Saving...' : status === 'saved' ? 'Saved' : 'Error' }}
    </span>
  </span>
</template>
