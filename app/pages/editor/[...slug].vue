<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import type { ProseMirrorDoc } from '../../../shared/types/prosemirror'
import { useDocumentStore } from '~/stores/document'
import { useUIStore } from '~/stores/ui'
import { usePlaceholders } from '~/composables/usePlaceholders'
import { useSelection } from '~/composables/useSelection'
import { useConditional, useRepeatEditor } from '~/composables/useConditional'

definePageMeta({
  layout: false,
})

const route = useRoute()
const slug = computed(() => {
  const param = route.params.slug
  return Array.isArray(param) ? param.join('/') : (param ?? '')
})

const templateName = computed(() =>
  decodeURIComponent(slug.value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase()),
)

const documentStore = useDocumentStore()
const uiStore = useUIStore()

const loading = ref(true)
const error = ref<string | null>(null)
const showPreview = ref(false)

const activeEditor = shallowRef<Editor | undefined>(undefined)
const canvasRef = ref<InstanceType<typeof import('~/components/organisms/EditorCanvas.vue').default> | null>(null)

const {
  placeholders, placeholderGroups, filteredPlaceholders,
  search: placeholderSearch, fetchPlaceholders,
} = usePlaceholders()

const {
  selectedNodeType, selectedNodeAttrs, activeMarks,
  isInRepeat, repeatContext, isInConditional, conditionalContext,
  nearestBranchContext, nearestBlockType, nearestBlockAttrs,
  updateFromEditor,
} = useSelection(activeEditor)

const {
  branches: conditionalBranches,
  activeBranchIndex: conditionalActiveBranchIndex,
  setBranchExpression,
  addElseIfBranch,
  removeBranch,
  setActiveBranch,
  updateFromEditor: updateConditionalFromEditor,
} = useConditional(activeEditor)

const {
  updateFromEditor: updateRepeatFromEditor,
  updateAttr: updateRepeatAttr,
} = useRepeatEditor(activeEditor)

const STORAGE_PREFIX = 'template:'
function getStorageKey(): string {
  return `${STORAGE_PREFIX}${slug.value}`
}

async function loadTemplate(): Promise<void> {
  loading.value = true
  error.value = null

  try {
    const stored = typeof localStorage !== 'undefined'
      ? localStorage.getItem(getStorageKey())
      : null

    if (stored) {
      documentStore.loadFromJson(JSON.parse(stored))
    } else {
      const doc = await $fetch(`/api/templates/${slug.value}`)
      documentStore.loadFromJson(doc as Parameters<typeof documentStore.loadFromJson>[0])
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load template'
  } finally {
    loading.value = false
  }
}

function saveToLocalStorage(): void {
  if (typeof localStorage === 'undefined') return
  documentStore.markSaving()
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(documentStore.getDocumentJson()))
    documentStore.markSaved()
  } catch {
    documentStore.markSaveError()
  }
}

let autosaveTimer: ReturnType<typeof setTimeout> | null = null

watch(() => documentStore.dirty, (isDirty) => {
  if (isDirty) {
    if (autosaveTimer) clearTimeout(autosaveTimer)
    autosaveTimer = setTimeout(() => {
      if (documentStore.dirty) saveToLocalStorage()
    }, 3000)
  }
})

function onUpdateContent(pageId: string, pm: ProseMirrorDoc): void {
  documentStore.updatePageContent(pageId, pm)
}

function onSelectPage(pageId: string): void {
  documentStore.selectPage(pageId)
}

function onSelectionUpdate(ed: Editor): void {
  activeEditor.value = ed
  updateFromEditor(ed)
  updateConditionalFromEditor(ed)
  updateRepeatFromEditor(ed)
}

function onInsertPlaceholder(key: string): void {
  const editor = activeEditor.value
  if (!editor) return

  const placeholder = placeholders.value.find(p => p.key === key)
  editor.chain().focus().insertContent({
    type: 'token',
    attrs: {
      expr: key,
      label: placeholder?.label ?? key,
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
}

function onPageNavigation(pageId: string): void {
  documentStore.selectPage(pageId)
  canvasRef.value?.scrollToPage(pageId)
}

const { data: previewHtml, refresh: refreshPreview } = useLazyFetch<string>('/api/render/preview', {
  method: 'POST',
  body: { slug: slug.value, mode: 'preview' },
  transform: (r: unknown) => typeof r === 'string' ? r : String(r ?? ''),
  immediate: false,
})

async function openPreview(): Promise<void> {
  await refreshPreview()
  showPreview.value = true
}

const selectedTokenForInspector = computed(() => {
  if (selectedNodeType.value !== 'token' || !selectedNodeAttrs.value) return null
  const attrs = selectedNodeAttrs.value
  return {
    expr: String(attrs.expr ?? ''),
    label: String(attrs.label ?? ''),
    valueType: String(attrs.value_type ?? ''),
    bold: !!attrs.bold,
    italic: !!attrs.italic,
    underline: !!attrs.underline,
    strike: !!attrs.strike,
  }
})

const selectedPageTitle = computed(() => {
  return documentStore.selectedPage?.title ?? null
})

provide('activeEditor', activeEditor)

onMounted(() => {
  loadTemplate()
  fetchPlaceholders('p2p_quote')
  uiStore.detectMobile()
})

onUnmounted(() => {
  if (autosaveTimer) clearTimeout(autosaveTimer)
  if (documentStore.dirty) saveToLocalStorage()
})
</script>

<template>
  <div
    v-if="loading"
    class="flex items-center justify-center h-screen bg-gray-100"
  >
    <div class="text-center">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4" />
      <p class="text-sm text-gray-500">
        Loading template...
      </p>
    </div>
  </div>

  <div
    v-else-if="error"
    class="flex items-center justify-center h-screen bg-gray-100"
  >
    <div class="text-center max-w-md">
      <p class="text-red-600 font-medium mb-2">
        Failed to load template
      </p>
      <p class="text-sm text-gray-500 mb-4">
        {{ error }}
      </p>
      <AtomsAppButton
        variant="primary"
        @click="loadTemplate"
      >
        Retry
      </AtomsAppButton>
    </div>
  </div>

  <template v-else>
    <TemplatesEditorLayout>
      <template #toolbar>
        <OrganismsTopToolbar
          :template-name="templateName"
          :is-preview-mode="false"
          :save-status="documentStore.saveStatus"
          @toggle-preview="openPreview"
          @toggle-sidebar="uiStore.toggleSidebar()"
        />
      </template>

      <template #sidebar>
        <OrganismsLeftSidebar
          :pages="documentStore.pages"
          :selected-page-id="documentStore.selectedPageId"
          :placeholders="filteredPlaceholders"
          :open="uiStore.sidebarOpen"
          @select-page="onPageNavigation"
          @insert-placeholder="onInsertPlaceholder"
          @close="uiStore.sidebarOpen = false"
        />
      </template>

      <template #canvas>
        <OrganismsEditorCanvas
          ref="canvasRef"
          :pages="documentStore.pages"
          :selected-page-id="documentStore.selectedPageId"
          :placeholders="placeholders"
          :zoom="uiStore.zoom"
          @update:content="onUpdateContent"
          @select-page="onSelectPage"
          @selection-update="onSelectionUpdate"
        />
      </template>

      <template #inspector>
        <OrganismsInspectorPanel
          :template-name="templateName"
          :page-count="documentStore.pageCount"
          :selected-page-title="selectedPageTitle"
          :is-preview-mode="false"
          :selected-token="selectedTokenForInspector"
          :selected-node-type="selectedNodeType"
          :selected-node-attrs="selectedNodeAttrs"
          :is-in-repeat="isInRepeat"
          :repeat-context="repeatContext"
          :is-in-conditional="isInConditional"
          :conditional-context="conditionalContext"
          :nearest-branch-context="nearestBranchContext"
          :nearest-block-type="nearestBlockType"
          :nearest-block-attrs="nearestBlockAttrs"
          :active-marks="activeMarks"
          :conditional-branches="conditionalBranches"
          :conditional-active-branch-index="conditionalActiveBranchIndex"
          @update:branch-expr="setBranchExpression"
          @add-elseif="addElseIfBranch"
          @remove-branch="removeBranch"
          @set-active-branch="setActiveBranch"
          @update:repeat-attr="updateRepeatAttr"
        />
      </template>
    </TemplatesEditorLayout>

    <OrganismsPreviewModal
      :html="previewHtml ?? ''"
      :open="showPreview"
      @close="showPreview = false"
    />
  </template>
</template>
