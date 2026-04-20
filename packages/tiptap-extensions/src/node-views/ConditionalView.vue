<script setup lang="ts">
import { NodeViewWrapper, NodeViewContent, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const activeBranchIndex = computed(() => (props.node.attrs.activeBranchIndex as number) ?? 0)
const branchCount = computed(() => props.node.childCount)
</script>

<template>
  <NodeViewWrapper
    as="section"
    class="conditional-node"
    data-conditional="1"
  >
    <div class="conditional-node__header">
      <span class="conditional-node__badge">IF/ELSE</span>
      <span class="conditional-node__meta">
        Branch {{ activeBranchIndex + 1 }} of {{ branchCount }}
      </span>
    </div>
    <NodeViewContent class="conditional-node__content" />
  </NodeViewWrapper>
</template>
