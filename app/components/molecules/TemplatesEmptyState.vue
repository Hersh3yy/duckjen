<template>
  <div class="text-center py-20 text-gray-400">
    {{ message }}
  </div>
</template>

<script setup lang="ts">
interface Props {
  message: string
}

defineProps<Props>()
</script>
