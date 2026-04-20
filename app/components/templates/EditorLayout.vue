<script setup lang="ts">
</script>

<template>
  <div class="h-screen flex flex-col overflow-hidden">
    <slot name="toolbar" />
    <div class="flex flex-1 overflow-hidden">
      <slot name="sidebar" />
      <slot name="canvas" />
      <slot name="inspector" />
    </div>
  </div>
</template>
