import { defineStore } from 'pinia'
import type { TemplateDocument, TemplatePage, ProseMirrorDoc } from '../../shared/types/prosemirror'

interface Snapshot {
  pages: TemplatePage[]
  selectedPageId: string | null
  timestamp: number
}

export const useDocumentStore = defineStore('document', () => {
  const pages = ref<TemplatePage[]>([])
  const selectedPageId = ref<string | null>(null)
  const dirty = ref(false)
  const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const header = ref<string | null>(null)
  const footer = ref<string | null>(null)
  const schemaVersion = ref(1)

  const undoStack = ref<Snapshot[]>([])
  const redoStack = ref<Snapshot[]>([])
  const MAX_UNDO = 50

  const selectedPage = computed((): TemplatePage | null =>
    pages.value.find(p => p.id === selectedPageId.value) ?? null,
  )

  const pageCount = computed(() => pages.value.length)

  function loadFromJson(doc: TemplateDocument): void {
    const docPages = doc.pages ? [...doc.pages] as TemplatePage[] : []
    pages.value = docPages
    header.value = doc.header ?? null
    footer.value = doc.footer ?? null
    schemaVersion.value = doc.schema_version ?? 1
    dirty.value = false
    saveStatus.value = 'idle'
    undoStack.value = []
    redoStack.value = []

    if (docPages.length > 0 && !selectedPageId.value) {
      selectedPageId.value = docPages[0]!.id
    }
  }

  function pushUndoSnapshot(): void {
    undoStack.value.push({
      pages: JSON.parse(JSON.stringify(pages.value)),
      selectedPageId: selectedPageId.value,
      timestamp: Date.now(),
    })
    if (undoStack.value.length > MAX_UNDO) {
      undoStack.value.shift()
    }
    redoStack.value = []
  }

  function updatePageContent(pageId: string, pm: ProseMirrorDoc): void {
    const idx = pages.value.findIndex(p => p.id === pageId)
    if (idx === -1) return

    pushUndoSnapshot()

    const page = pages.value[idx]!
    pages.value[idx] = { ...page, pm } as TemplatePage
    markDirty()
  }

  function selectPage(pageId: string): void {
    if (pages.value.some(p => p.id === pageId)) {
      selectedPageId.value = pageId
    }
  }

  function addPage(afterPageId?: string): void {
    pushUndoSnapshot()

    const newId = `page_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`
    const newPage: TemplatePage = {
      id: newId,
      title: `Page ${pages.value.length + 1}`,
      pm: { type: 'doc', content: [{ type: 'paragraph' }] },
    }

    if (afterPageId) {
      const idx = pages.value.findIndex(p => p.id === afterPageId)
      pages.value.splice(idx + 1, 0, newPage)
    } else {
      pages.value.push(newPage)
    }

    selectedPageId.value = newId
    markDirty()
  }

  function removePage(pageId: string): void {
    if (pages.value.length <= 1) return

    pushUndoSnapshot()

    const idx = pages.value.findIndex(p => p.id === pageId)
    if (idx === -1) return

    pages.value.splice(idx, 1)

    if (selectedPageId.value === pageId) {
      selectedPageId.value = pages.value[Math.min(idx, pages.value.length - 1)]?.id ?? null
    }

    markDirty()
  }

  function reorderPages(orderedIds: string[]): void {
    pushUndoSnapshot()

    const pageMap = new Map(pages.value.map(p => [p.id, p]))
    const reordered: TemplatePage[] = []

    for (const id of orderedIds) {
      const page = pageMap.get(id)
      if (page) reordered.push(page)
    }

    pages.value = reordered
    markDirty()
  }

  function undo(): void {
    const snapshot = undoStack.value.pop()
    if (!snapshot) return

    redoStack.value.push({
      pages: JSON.parse(JSON.stringify(pages.value)),
      selectedPageId: selectedPageId.value,
      timestamp: Date.now(),
    })

    pages.value = snapshot.pages
    selectedPageId.value = snapshot.selectedPageId
    markDirty()
  }

  function redo(): void {
    const snapshot = redoStack.value.pop()
    if (!snapshot) return

    undoStack.value.push({
      pages: JSON.parse(JSON.stringify(pages.value)),
      selectedPageId: selectedPageId.value,
      timestamp: Date.now(),
    })

    pages.value = snapshot.pages
    selectedPageId.value = snapshot.selectedPageId
    markDirty()
  }

  function markDirty(): void {
    dirty.value = true
    saveStatus.value = 'idle'
  }

  function getDocumentJson(): TemplateDocument {
    return {
      schema_version: schemaVersion.value,
      pages: JSON.parse(JSON.stringify(pages.value)),
      header: header.value,
      footer: footer.value,
    }
  }

  function markSaved(): void {
    dirty.value = false
    saveStatus.value = 'saved'
  }

  function markSaving(): void {
    saveStatus.value = 'saving'
  }

  function markSaveError(): void {
    saveStatus.value = 'error'
  }

  return {
    pages,
    selectedPageId,
    dirty,
    saveStatus,
    header,
    footer,
    schemaVersion,
    selectedPage,
    pageCount,
    loadFromJson,
    updatePageContent,
    selectPage,
    addPage,
    removePage,
    reorderPages,
    undo,
    redo,
    markDirty,
    markSaved,
    markSaving,
    markSaveError,
    getDocumentJson,
    canUndo: computed(() => undoStack.value.length > 0),
    canRedo: computed(() => redoStack.value.length > 0),
  }
})
