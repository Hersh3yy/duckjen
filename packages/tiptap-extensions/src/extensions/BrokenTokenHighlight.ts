import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node as PmNode } from '@tiptap/pm/model'

interface PlaceholderDef {
  key?: string
  path_expression?: string
  value_type?: string
  items?: Record<string, unknown>
}

interface RepeatStackEntry {
  alias: string
  fields: Set<string> | null
}

export interface BrokenTokenHighlightOptions {
  placeholders: PlaceholderDef[]
}

function createDecorations(doc: PmNode, placeholders: PlaceholderDef[]): DecorationSet {
  const decorations: Decoration[] = []
  const validPaths = new Set<string>()
  const collectionSchemas = new Map<string, Set<string>>()

  ;(placeholders || []).forEach(p => {
    const valueType = String(p.value_type || '').toLowerCase()
    if (valueType === 'collection') {
      const collectionExpr = String(p.path_expression || p.key || '').trim()
      const items = p.items && typeof p.items === 'object' && !Array.isArray(p.items) ? p.items : null
      if (collectionExpr && items) {
        collectionSchemas.set(collectionExpr, new Set(Object.keys(items)))
      }
    }
    if (p.path_expression) {
      const pe = String(p.path_expression).trim()
      validPaths.add(pe)
      validPaths.add(pe.replace(/\./g, ':'))
      validPaths.add(pe.replace(/:/g, '.'))
    }
    if (p.key) {
      const k = String(p.key).trim()
      validPaths.add(k)
      validPaths.add(k.replace(/\./g, ':'))
      validPaths.add(k.replace(/:/g, '.'))
    }
  })

  validPaths.add('date:today')
  validPaths.add('date.today')
  validPaths.add('id')
  validPaths.add('index')
  validPaths.add('count')

  function isValidRepeatAliasPath(path: string, repeatCtx: RepeatStackEntry | undefined): boolean {
    if (!repeatCtx?.alias) return false
    const alias = String(repeatCtx.alias)
    if (!path.startsWith(`${alias}.`)) return false
    const suffix = path.slice(alias.length + 1)
    if (!suffix) return false
    if (!repeatCtx.fields) return true
    if (repeatCtx.fields.has(suffix)) return true
    const root = suffix.split('.')[0]!
    return repeatCtx.fields.has(root)
  }

  function normalizePath(expr: string): string {
    const raw = String(expr || '').trim()
    if (!raw) return ''
    return raw.split('|')[0]!.trim()
  }

  function walk(node: PmNode, pos: number, repeatStack: RepeatStackEntry[]): void {
    if (!node?.type) return

    let pushed = false
    if (node.type.name === 'repeat') {
      const attrs = node.attrs || {}
      const collectionExpr = String(attrs.collection_expr || '').trim()
      const alias = String(attrs.item_alias || 'item').trim() || 'item'
      const fields = collectionSchemas.get(collectionExpr) || null
      repeatStack.push({ alias, fields })
      pushed = true
    }

    if (node.type.name === 'token') {
      const expr = String(node.attrs?.expr ?? '').trim()
      const path = normalizePath(expr)
      if (path) {
        const ok = validPaths.has(path)
          || validPaths.has(path.replace(/\./g, ':'))
          || validPaths.has(path.replace(/:/g, '.'))
          || (repeatStack.length > 0 && isValidRepeatAliasPath(path, repeatStack[repeatStack.length - 1]))

        if (!ok) {
          decorations.push(
            Decoration.node(pos, pos + node.nodeSize, {
              class: 'is-broken-placeholder',
              'data-pt-tooltip': `Onbekend veld: ${path}`,
              'data-pt-tooltip-pos': 'top',
            }),
          )
        }
      }
    }

    const content = node.content
    if (content?.childCount) {
      let offset = 0
      for (let i = 0; i < content.childCount; i++) {
        const child = content.child(i)
        const childPos = pos + 1 + offset
        walk(child, childPos, repeatStack)
        offset += child.nodeSize
      }
    }

    if (pushed) repeatStack.pop()
  }

  walk(doc, 0, [])
  return DecorationSet.create(doc, decorations)
}

export const BrokenTokenHighlight = Extension.create<BrokenTokenHighlightOptions>({
  name: 'brokenTokenHighlight',

  addOptions() {
    return {
      placeholders: [],
    }
  },

  addProseMirrorPlugins() {
    const extension = this

    return [
      new Plugin({
        key: new PluginKey('brokenTokenHighlight'),
        state: {
          init(_, { doc }) {
            return createDecorations(doc, extension.options.placeholders)
          },
          apply(tr, value, _oldState, newState) {
            const placeholdersChanged = tr.getMeta('brokenTokenHighlight:placeholdersChanged')
            if (tr.docChanged || placeholdersChanged) {
              return createDecorations(newState.doc, extension.options.placeholders)
            }
            return value.map(tr.mapping, tr.doc)
          },
        },
        props: {
          decorations(state) {
            return this.getState(state) as DecorationSet
          },
        },
      }),
    ]
  },
})
