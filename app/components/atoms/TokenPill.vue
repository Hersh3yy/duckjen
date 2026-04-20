<script setup lang="ts">
interface Props {
  expr: string
  label?: string | null
  valueType?: string | null
  resolved?: boolean
}

withDefaults(defineProps<Props>(), {
  label: null,
  valueType: null,
  resolved: false,
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-mono whitespace-nowrap cursor-default"
    :class="resolved
      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
      : 'bg-amber-50 text-amber-800 border border-amber-200'"
    :title="expr"
  >
    <svg
      v-if="!resolved"
      xmlns="http://www.w3.org/2000/svg"
      class="h-3 w-3 text-amber-500 shrink-0"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fill-rule="evenodd"
        d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633z"
        clip-rule="evenodd"
      />
    </svg>
    {{ label || expr }}
    <span
      v-if="valueType"
      class="text-[10px] opacity-60"
    >{{ valueType }}</span>
  </span>
</template>
