<script setup lang="ts">
interface Props {
  expr: string
  label: string
  valueType?: string | null
  isCollection?: boolean
}

withDefaults(defineProps<Props>(), {
  valueType: null,
  isCollection: false,
})

defineEmits<{
  insert: [expr: string]
}>()
</script>

<template>
  <button
    class="w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors hover:bg-blue-50 group flex items-center gap-2"
    :title="expr"
    @click="$emit('insert', expr)"
  >
    <svg
      v-if="isCollection"
      xmlns="http://www.w3.org/2000/svg"
      class="h-3.5 w-3.5 text-purple-500 shrink-0"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
    </svg>
    <svg
      v-else
      xmlns="http://www.w3.org/2000/svg"
      class="h-3.5 w-3.5 text-amber-500 shrink-0"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fill-rule="evenodd"
        d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633z"
        clip-rule="evenodd"
      />
    </svg>
    <span class="flex-1 truncate text-gray-700 group-hover:text-blue-700">{{ label }}</span>
    <span
      v-if="valueType"
      class="text-[10px] text-gray-400 shrink-0"
    >{{ valueType }}</span>
  </button>
</template>
