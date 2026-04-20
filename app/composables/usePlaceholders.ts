import type { BackendPlaceholder, BackendPlaceholderResponse, PlaceholderItem } from '../../shared/types/placeholder'

/**
 * Composable that manages the full placeholder catalog fetched from the backend.
 *
 * The backend (spoofed for now, GraphQL later) returns all available placeholders
 * for a document type. This composable transforms them into the UI shape used by
 * LeftSidebar, PlaceholderAutocomplete, and BrokenTokenHighlight.
 *
 * Collection-type placeholders expose their nested item fields so that repeat
 * contexts can offer scoped `{alias}.*` suggestions.
 */
export function usePlaceholders() {
  const rawPlaceholders = ref<readonly BackendPlaceholder[]>([])
  const groupLabels = ref<Record<string, string>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchPlaceholders(documentType: string): Promise<void> {
    loading.value = true
    error.value = null

    try {
      const data = await $fetch<BackendPlaceholderResponse>(
        `/api/placeholders/${encodeURIComponent(documentType)}`,
      )
      rawPlaceholders.value = data.placeholders
      groupLabels.value = data.groupLabels
    }
    catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load placeholders'
    }
    finally {
      loading.value = false
    }
  }

  const search = ref('')

  const placeholders = computed<PlaceholderItem[]>(() => {
    return rawPlaceholders.value.map((bp): PlaceholderItem => {
      const groupKey = resolveGroupKey(bp.key)
      return {
        key: bp.key,
        label: bp.label,
        valueType: bp.value_type,
        isCollection: bp.value_type === 'collection',
        group: groupKey,
        groupLabel: groupLabels.value[groupKey] ?? capitalize(groupKey),
        description: bp.description,
        collectionItems: bp.items
          ? Object.fromEntries(
            Object.entries(bp.items).map(([k, v]) => [k, { label: v.label, valueType: v.value_type }]),
          )
          : undefined,
      }
    })
  })

  const filteredPlaceholders = computed<PlaceholderItem[]>(() => {
    const q = search.value.toLowerCase().trim()
    if (!q) return placeholders.value

    const words = q.split(/\s+/).filter(Boolean)
    return placeholders.value.filter(p => {
      const text = `${p.label} ${p.key} ${p.groupLabel}`.toLowerCase()
      return words.every(w => text.includes(w))
    })
  })

  const placeholderGroups = computed<Record<string, PlaceholderItem[]>>(() => {
    const groups: Record<string, PlaceholderItem[]> = {}
    for (const p of filteredPlaceholders.value) {
      const label = p.groupLabel
      if (!groups[label]) groups[label] = []
      groups[label]!.push(p)
    }
    return groups
  })

  /**
   * For a given repeat alias + collection key, returns the scoped item placeholders.
   * E.g. if alias='borrower' and collection='borrower.all', returns
   * [{ key: 'borrower.name', label: 'Naam', ... }, ...]
   */
  function getScopedPlaceholders(alias: string, collectionKey: string): PlaceholderItem[] {
    const collection = placeholders.value.find(p => p.key === collectionKey)
    if (!collection?.collectionItems) return []

    return Object.entries(collection.collectionItems).map(([field, meta]): PlaceholderItem => ({
      key: `${alias}.${field}`,
      label: meta.label,
      valueType: meta.valueType,
      isCollection: false,
      group: alias,
      groupLabel: `${alias} (item)`,
    }))
  }

  /**
   * Flat lookup map for checking if a token expression is valid.
   * Used by BrokenTokenHighlight.
   */
  const knownKeys = computed<Set<string>>(() => {
    const keys = new Set<string>()
    for (const p of rawPlaceholders.value) {
      keys.add(p.key)
      if (p.items) {
        for (const itemKey of Object.keys(p.items)) {
          keys.add(`${p.key}.${itemKey}`)
        }
      }
    }
    return keys
  })

  return {
    search,
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    placeholders,
    filteredPlaceholders,
    placeholderGroups,
    groupLabels: computed(() => groupLabels.value),
    knownKeys,
    fetchPlaceholders,
    getScopedPlaceholders,
  }
}

function resolveGroupKey(key: string): string {
  const dot = key.indexOf('.')
  return dot > 0 ? key.substring(0, dot) : key
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
