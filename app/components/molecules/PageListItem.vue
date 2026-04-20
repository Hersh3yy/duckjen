<script setup lang="ts">
interface Props {
  pageId: string
  title: string
  index: number
  active?: boolean
}

defineProps<Props>()
defineEmits<{
  select: [pageId: string]
}>()
</script>

<template>
  <button
    class="w-full text-left px-3 py-2 rounded-md text-sm transition-colors group"
    :class="active
      ? 'bg-blue-50 text-blue-900 font-medium'
      : 'text-gray-700 hover:bg-gray-100'"
    @click="$emit('select', pageId)"
  >
    <div class="flex items-center gap-2">
      <span
        class="flex-shrink-0 w-5 h-5 rounded text-xs flex items-center justify-center font-mono"
        :class="active
          ? 'bg-blue-600 text-white'
          : 'bg-gray-200 text-gray-500 group-hover:bg-gray-300'"
      >{{ index + 1 }}</span>
      <span class="truncate">{{ title || `Page ${index + 1}` }}</span>
    </div>
  </button>
</template>
