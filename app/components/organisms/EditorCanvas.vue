<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import type { TemplatePage, ProseMirrorDoc } from '../../../shared/types/prosemirror'
import type { PlaceholderItem } from '../../../shared/types/placeholder'

interface Props {
  pages: readonly TemplatePage[]
  selectedPageId: string | null
  placeholders: PlaceholderItem[]
  zoom?: number
}

const props = withDefaults(defineProps<Props>(), {
  zoom: 1,
})

const emit = defineEmits<{
  'update:content': [pageId: string, pm: ProseMirrorDoc]
  'select-page': [pageId: string]
  'selection-update': [editor: Editor]
}>()

const canvasRef = ref<HTMLElement | null>(null)
const pageRefs = ref<Map<string, InstanceType<typeof import('../molecules/CanvasPage.vue').default>>>(new Map())

function setPageRef(pageId: string, el: unknown): void {
  if (el) {
    pageRefs.value.set(pageId, el as InstanceType<typeof import('../molecules/CanvasPage.vue').default>)
  } else {
    pageRefs.value.delete(pageId)
  }
}

function getActiveEditor(): Editor | undefined {
  if (!props.selectedPageId) return undefined
  const pageComponent = pageRefs.value.get(props.selectedPageId)
  return (pageComponent as { editor?: { value?: Editor } })?.editor?.value
}

function scrollToPage(pageId: string): void {
  const el = canvasRef.value?.querySelector(`[data-page-id="${pageId}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

provide('getActiveEditor', getActiveEditor)
provide('scrollToPage', scrollToPage)

defineExpose({ getActiveEditor, scrollToPage })
</script>

<template>
  <div
    ref="canvasRef"
    class="flex-1 overflow-auto bg-gray-200 p-4 lg:p-8"
  >
    <div class="max-w-[900px] mx-auto">
      <MoleculesCanvasPage
        v-for="page in pages"
        :key="page.id"
        :ref="(el: unknown) => setPageRef(page.id, el)"
        :page="page"
        :placeholders="placeholders"
        :zoom="zoom"
        :is-active="page.id === selectedPageId"
        @update:content="(pm: ProseMirrorDoc) => emit('update:content', page.id, pm)"
        @focus="emit('select-page', page.id)"
        @selection-update="(ed: Editor) => emit('selection-update', ed)"
      />
    </div>
  </div>
</template>
