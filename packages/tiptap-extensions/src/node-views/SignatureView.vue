<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const label = computed(() => (props.node.attrs.label as string) || 'Handtekening')
const columns = computed(() => (props.node.attrs.columns as number) || 1)
const showDate = computed(() => !!props.node.attrs.show_date)
</script>

<template>
  <NodeViewWrapper
    as="div"
    class="signature-node"
    data-signature="1"
    :contenteditable="false"
  >
    <div class="signature-node__header">
      <span class="signature-node__badge">SIGNATURE</span>
      <span class="signature-node__meta">{{ label }}</span>
    </div>
    <div
      class="signature-node__slots"
      :style="{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: '1rem' }"
    >
      <div
        v-for="i in columns"
        :key="i"
        class="signature-node__slot"
      >
        <div class="signature-node__dotted-line" />
        <div class="signature-node__placeholder">Signature {{ i }}</div>
        <div
          v-if="showDate"
          class="signature-node__date"
        >
          Date: ___________
        </div>
      </div>
    </div>
  </NodeViewWrapper>
</template>
