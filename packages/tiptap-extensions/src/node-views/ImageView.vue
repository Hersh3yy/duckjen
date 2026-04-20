<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const src = computed(() => (props.node.attrs.src as string) || '')
const alt = computed(() => (props.node.attrs.alt as string) || '')
const align = computed(() => (props.node.attrs.align as string) || 'left')
const showBorder = computed(() => !!props.node.attrs.show_border)
const borderColor = computed(() => (props.node.attrs.border_color as string) || '#d1d5db')
const borderRadius = computed(() => !!props.node.attrs.border_radius)
const caption = computed(() => (props.node.attrs.caption as string) || '')
</script>

<template>
  <NodeViewWrapper
    as="figure"
    class="image-node"
    :class="[`image-node--${align}`]"
    :data-drag-handle="true"
  >
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      class="image-node__img"
      :style="{
        border: showBorder ? `1px solid ${borderColor}` : 'none',
        borderRadius: borderRadius ? '4px' : '0',
      }"
    >
    <div
      v-else
      class="image-node__placeholder"
    >
      No image source
    </div>
    <figcaption
      v-if="caption"
      class="image-node__caption"
    >
      {{ caption }}
    </figcaption>
  </NodeViewWrapper>
</template>
