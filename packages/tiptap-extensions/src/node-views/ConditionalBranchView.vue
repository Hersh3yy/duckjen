<script setup lang="ts">
import { NodeViewWrapper, NodeViewContent, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const branchType = computed(() => (props.node.attrs.branchType as string) || 'if')
const expr = computed(() => (props.node.attrs.expr as string) || '')
const isActive = computed(() => !!props.node.attrs.isActive)

const badgeLabel = computed(() => {
  if (branchType.value === 'else') return 'ELSE'
  if (branchType.value === 'elseif') return 'ELSE IF'
  return 'IF'
})

const hasExpr = computed(() => expr.value.length > 0)
const needsExpr = computed(() => branchType.value !== 'else' && !hasExpr.value)
</script>

<template>
  <NodeViewWrapper
    as="div"
    class="conditional-branch-node"
    :class="{
      'is-active': isActive,
      'has-no-expr': needsExpr,
    }"
    data-conditional-branch="1"
  >
    <div class="conditional-branch-node__header">
      <span class="conditional-branch-node__badge">{{ badgeLabel }}</span>
      <span
        v-if="hasExpr"
        class="conditional-branch-node__expr"
      >{{ expr }}</span>
      <span
        v-else-if="needsExpr"
        class="conditional-branch-node__expr conditional-branch-node__expr--empty"
      >Click to set expression in inspector →</span>
    </div>
    <NodeViewContent class="conditional-branch-node__content" />
  </NodeViewWrapper>
</template>
