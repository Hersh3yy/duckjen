/**
 * Backend placeholder types — mirrors the PHP ContextBuilder serialization format.
 *
 * The Laravel endpoint returns:
 *   GET /api/pdf-templates/{id}/placeholders
 *   → { placeholders: BackendPlaceholder[], groupLabels: Record<string, string> }
 */

export interface BackendPlaceholderMeta {
  readonly label: string
  readonly value_type: 'string' | 'multiline' | 'money' | 'date' | 'number' | 'percent' | 'boolean' | 'array' | 'collection'
  readonly example?: unknown
  readonly description?: string
}

export interface BackendCollectionPlaceholder extends BackendPlaceholderMeta {
  readonly value_type: 'collection'
  readonly example_count?: number
  readonly items: Record<string, BackendPlaceholderMeta>
}

export interface BackendPlaceholder extends BackendPlaceholderMeta {
  readonly key: string
  readonly path_expression: string
  readonly example_count?: number
  readonly items?: Record<string, BackendPlaceholderMeta>
}

export interface BackendPlaceholderResponse {
  readonly placeholders: readonly BackendPlaceholder[]
  readonly groupLabels: Record<string, string>
}

/**
 * UI-facing placeholder item used by LeftSidebar, PlaceholderAutocomplete, and
 * BrokenTokenHighlight. Transformed from the backend shape.
 */
export interface PlaceholderItem {
  readonly key: string
  readonly label: string
  readonly valueType: string | null
  readonly isCollection: boolean
  readonly group: string
  readonly groupLabel: string
  readonly description?: string
  readonly collectionItems?: Record<string, { label: string; valueType: string }>
}
