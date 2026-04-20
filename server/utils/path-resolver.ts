/**
 * Resolves dot-notation paths against a nested context object.
 * e.g. "property.loan.amount" traverses { property: { loan: { amount: 250000 } } }
 */
export function resolvePath(path: string, context: Record<string, unknown>): unknown {
  if (!path || !context) {
    return undefined
  }

  const segments = path.split('.')
  let current: unknown = context

  for (const segment of segments) {
    if (current === null || current === undefined) {
      return undefined
    }

    if (typeof current === 'object' && !Array.isArray(current)) {
      current = (current as Record<string, unknown>)[segment]
    }
    else if (Array.isArray(current)) {
      const index = Number(segment)
      if (!Number.isNaN(index)) {
        current = current[index]
      }
      else {
        return undefined
      }
    }
    else {
      return undefined
    }
  }

  return current
}
