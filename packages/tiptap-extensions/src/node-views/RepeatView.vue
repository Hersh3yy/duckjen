<script setup lang="ts">
import { NodeViewWrapper, NodeViewContent, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)

const collectionExpr = computed(() => (props.node.attrs.collection_expr as string) || '')
const itemAlias = computed(() => (props.node.attrs.item_alias as string) || 'item')
const previewCount = computed(() => (props.node.attrs.preview_count as number) || 3)

const hasCollection = computed(() => collectionExpr.value.length > 0)
</script>

<template>
  <NodeViewWrapper
    as="section"
    class="repeat-node"
    :class="{ 'has-no-collection': !hasCollection }"
    data-repeat="1"
  >
    <div class="repeat-node__header">
      <span class="repeat-node__badge">REPEAT</span>
      <span
        v-if="hasCollection"
        class="repeat-node__meta"
      >
        {{ collectionExpr }} as <strong>{{ itemAlias }}</strong>
        <span class="repeat-node__count">&times;{{ previewCount }}</span>
      </span>
      <span
        v-else
        class="repeat-node__meta repeat-node__meta--empty"
      >
        Set collection in inspector →
      </span>
    </div>
    <NodeViewContent class="repeat-node__content" />
  </NodeViewWrapper>
</template>
