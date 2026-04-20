import { getPlaceholderRegistry } from '../../data/placeholder-registry'

/**
 * GET /api/placeholders/:documentType
 *
 * Spoofs the Laravel GraphQL `pdfTemplatePlaceholders(documentType)` query.
 * Returns the full placeholder catalog for the given document type.
 *
 * When GraphQL is wired, replace this with a proxy to:
 *   query { pdfTemplatePlaceholders(documentType: $type) { key label valueType ... } }
 */
export default defineEventHandler((event) => {
  const documentType = getRouterParam(event, 'documentType') ?? 'p2p_quote'
  return getPlaceholderRegistry(documentType)
})
