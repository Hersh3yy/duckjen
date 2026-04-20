import { useDocumentStore } from '~/stores/document'
import type { TemplateDocument } from '../../shared/types/prosemirror'

interface UseDocumentOptions {
  slug: Ref<string> | string
}

export function useDocument(options: UseDocumentOptions) {
  const store = useDocumentStore()
  const slug = toRef(options.slug)
  const loading = ref(true)
  const error = ref<string | null>(null)

  const STORAGE_PREFIX = 'template:'

  function getStorageKey(): string {
    return `${STORAGE_PREFIX}${slug.value}`
  }

  async function load(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      const stored = typeof localStorage !== 'undefined'
        ? localStorage.getItem(getStorageKey())
        : null

      if (stored) {
        const doc = JSON.parse(stored) as TemplateDocument
        store.loadFromJson(doc)
      } else {
        const doc = await $fetch<TemplateDocument>(`/api/templates/${slug.value}`)
        store.loadFromJson(doc)
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load template'
    } finally {
      loading.value = false
    }
  }

  function saveToLocalStorage(): void {
    if (typeof localStorage === 'undefined') return

    store.markSaving()
    try {
      const json = store.getDocumentJson()
      localStorage.setItem(getStorageKey(), JSON.stringify(json))
      store.markSaved()
    } catch {
      store.markSaveError()
    }
  }

  let autosaveTimer: ReturnType<typeof setTimeout> | null = null
  const AUTOSAVE_DELAY = 3000

  function scheduleAutosave(): void {
    if (autosaveTimer) clearTimeout(autosaveTimer)
    autosaveTimer = setTimeout(() => {
      if (store.dirty) {
        saveToLocalStorage()
      }
    }, AUTOSAVE_DELAY)
  }

  watch(() => store.dirty, (isDirty) => {
    if (isDirty) scheduleAutosave()
  })

  function clearLocalDraft(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(getStorageKey())
    }
  }

  onMounted(() => {
    load()
  })

  onUnmounted(() => {
    if (autosaveTimer) clearTimeout(autosaveTimer)
    if (store.dirty) saveToLocalStorage()
  })

  return {
    loading,
    error,
    store,
    load,
    saveToLocalStorage,
    clearLocalDraft,
    pages: computed(() => store.pages),
    selectedPage: computed(() => store.selectedPage),
    selectedPageId: computed(() => store.selectedPageId),
    dirty: computed(() => store.dirty),
    saveStatus: computed(() => store.saveStatus),
    pageCount: computed(() => store.pageCount),
  }
}
