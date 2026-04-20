type FilterFn = (value: unknown, ...args: string[]) => unknown

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (value === null || value === undefined) return []
  return [value]
}

function formatMoney(value: number, options?: { cents?: boolean, dash?: boolean }): string {
  const { cents = true, dash = false } = options ?? {}
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  const intPart = Math.floor(abs)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')

  if (dash) return `${sign}€ ${intPart},-`
  if (!cents) return `${sign}€ ${intPart}`

  const decPart = (abs % 1).toFixed(2).slice(2)
  return `${sign}€ ${intPart},${decPart}`
}

function formatDecimal(value: number): string {
  return value.toFixed(2).replace('.', ',')
}

function ucfirst(str: string): string {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function joinNaturalLanguage(items: string[], conjunction = 'en'): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]!
  const last = items[items.length - 1]
  const rest = items.slice(0, -1)
  return `${rest.join(', ')} ${conjunction} ${last}`
}

function formatDate(value: unknown, format?: string): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value))
  if (Number.isNaN(date.getTime())) return String(value)

  const fmt = format ?? 'd-m-Y'
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString()

  return fmt
    .replace('d', day)
    .replace('m', month)
    .replace('Y', year)
    .replace('y', year.slice(2))
}

const filters: Record<string, FilterFn> = {
  money: v => formatMoney(Number(v)),
  money_no_cents: v => formatMoney(Number(v), { cents: false }),
  money_dash: v => formatMoney(Number(v), { dash: true }),
  percent: v => `${formatDecimal(Number(v))}%`,
  upper: v => String(v).toUpperCase(),
  lower: v => String(v).toLowerCase(),
  ucfirst: v => ucfirst(String(v)),
  pluck: (v, field) => {
    return toArray(v).map((item) => {
      if (typeof item === 'object' && item !== null) {
        return (item as Record<string, unknown>)[field!]
      }
      return item
    })
  },
  join: (v, sep = ', ') => toArray(v).map(String).join(sep),
  join_nl: v => joinNaturalLanguage(toArray(v).map(String), 'en'),
  count: v => Array.isArray(v) ? v.length : 0,
  first: v => Array.isArray(v) ? v[0] : v,
  last: v => Array.isArray(v) ? v.at(-1) : v,
  default: (v, fallback = '') => (v == null || v === '') ? fallback : v,
  format: (v, fmt) => formatDate(v, fmt),
  sum: (v, field) => {
    const arr = toArray(v)
    return arr.reduce<number>((acc, item) => {
      const val = field && typeof item === 'object' && item !== null
        ? Number((item as Record<string, unknown>)[field])
        : Number(item)
      return acc + (Number.isNaN(val) ? 0 : val)
    }, 0)
  },
}

interface ParsedFilter {
  name: string
  args: string[]
}

function parseFilterChain(chain: string): ParsedFilter[] {
  return chain.split('|').map((segment) => {
    const trimmed = segment.trim()
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx === -1) {
      return { name: trimmed, args: [] }
    }
    const name = trimmed.slice(0, colonIdx).trim()
    const argStr = trimmed.slice(colonIdx + 1).trim()
    const arg = argStr.startsWith('\'') && argStr.endsWith('\'')
      ? argStr.slice(1, -1)
      : argStr
    return { name, args: [arg] }
  })
}

export function applyFilters(value: unknown, filterChain: string): unknown {
  if (!filterChain.trim()) return value
  const parsed = parseFilterChain(filterChain)
  return parsed.reduce<unknown>(
    (val, { name, args }) => {
      const fn = filters[name]
      return fn ? fn(val, ...args) : val
    },
    value,
  )
}
