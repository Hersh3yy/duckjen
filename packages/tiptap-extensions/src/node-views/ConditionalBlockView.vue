<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const name = computed(() => (props.node.attrs.name as string) || 'Voorwaarde')
</script>

<template>
  <NodeViewWrapper
    as="span"
    class="PdfTemplateEditorConditionalBlock"
    :contenteditable="false"
    data-conditional-block="1"
  >
    <span class="PdfTemplateEditorConditionalBlock__label">{{ name }}</span>
  </NodeViewWrapper>
</template>
