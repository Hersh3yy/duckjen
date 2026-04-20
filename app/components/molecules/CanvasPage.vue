<script setup lang="ts">
import { EditorContent, type Editor } from '@tiptap/vue-3'
import { useEditorExtensions } from '~/composables/useEditorExtensions'
import type { PlaceholderItem } from '../../../shared/types/placeholder'
import type { TemplatePage, ProseMirrorDoc } from '../../../shared/types/prosemirror'

interface Props {
  page: TemplatePage
  placeholders: PlaceholderItem[]
  zoom: number
  isActive: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:content': [pm: ProseMirrorDoc]
  'focus': []
  'selection-update': [editor: Editor]
}>()

const pageContent = computed(() => props.page.pm)

const { editor } = useEditorExtensions({
  content: pageContent,
  placeholders: computed(() => props.placeholders),
  onUpdate(json) {
    emit('update:content', json)
  },
  onSelectionUpdate(ed) {
    emit('selection-update', ed)
  },
  onFocus() {
    emit('focus')
  },
  onPlaceholderSelect(item, from) {
    if (!editor.value) return
    const placeholder = props.placeholders.find(p => p.key === item.key)
    editor.value.chain().focus().insertContentAt(from, {
      type: 'token',
      attrs: {
        expr: item.key,
        label: placeholder?.label ?? item.label ?? item.key,
        value_type: placeholder?.valueType ?? null,
        format: null,
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        superscript: false,
        subscript: false,
        render_as_list: false,
        list_type: 'bulletList',
        list_style: null,
      },
    }).run()
  },
})

defineExpose({ editor })
</script>

<template>
  <div
    class="PdfTemplateEditorCanvas__pageWrap"
    :style="{ transform: `scale(${zoom})` }"
  >
    <div
      class="PdfTemplateEditorCanvas__page"
      :class="{ 'PdfTemplateEditorCanvas__page--active': isActive }"
      :data-page-id="page.id"
    >
      <div class="PdfTemplateEditorCanvas__headerOverlay" />

      <div class="PdfTemplateEditorCanvas__tiptap">
        <ClientOnly>
          <EditorContent
            v-if="editor"
            :editor="editor"
          />
        </ClientOnly>
      </div>

      <div class="PdfTemplateEditorCanvas__footerOverlay" />
    </div>
    <div class="PdfTemplateEditorCanvas__pageNumber">
      {{ page.title || 'Untitled' }}
    </div>
  </div>
</template>
