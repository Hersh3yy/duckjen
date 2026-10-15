<template>
  <NuxtLink
    :to="to"
    class="group block bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
  >
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
          {{ name }}
        </h2>
        <p class="mt-1 text-xs text-gray-400 font-mono">
          {{ filename }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <AtomsAppBadge variant="neutral">
          JSON
        </AtomsAppBadge>
        <AtomsIconsChevronRight ui-class="text-gray-300 group-hover:text-blue-500 transition-colors" />
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
interface Props {
  name: string
  filename: string
  to: string
}

defineProps<Props>()
</script>
