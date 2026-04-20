<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'

defineProps(nodeViewProps)
</script>

<template>
  <NodeViewWrapper
    as="div"
    class="page-break-node"
    data-page-break="1"
    :contenteditable="false"
  >
    <hr class="page-break-node__line">
    <span class="page-break-node__label">Page Break</span>
  </NodeViewWrapper>
</template>
