import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

const pluginKey = new PluginKey('placeholderAutocomplete')

interface AutocompleteState {
  active: boolean
  query: string
  selectedIndex: number
  selectedGroupIndex: number
  position: number | null
  endPosition: number | null
}

interface PlaceholderDef {
  key: string
  label?: string
  path_expression?: string
  description?: string
}

interface PlaceholderGroup {
  title: string
  items: PlaceholderDef[]
  order: number
}

export interface PlaceholderAutocompleteOptions {
  placeholders: PlaceholderDef[]
  groupLabels: Record<string, string>
  onSelect: ((item: PlaceholderDef, from: number, to: number) => void) | null
}

function filterPlaceholders(placeholders: PlaceholderDef[], query: string): PlaceholderDef[] {
  if (!Array.isArray(placeholders)) return []
  const q = (query || '').toLowerCase().trim()
  if (!q) return placeholders

  const words = q.split(/\s+/).filter(Boolean)
  return placeholders.filter((p) => {
    const key = String(p.key || '').toLowerCase()
    const label = String(p.label || '').toLowerCase()
    const path = String(p.path_expression || p.key || '').toLowerCase()
    const desc = String(p.description || '').toLowerCase()
    return words.every(word => key.includes(word) || label.includes(word) || path.includes(word) || desc.includes(word))
  })
}

function getGroupOrder(prefix: string): number {
  const order = ['quote', 'loan', 'construction_deposit', 'borrower', 'collateral', 'securities', 'costs', 'employee', 'passing', 'date', 'other']
  const idx = order.indexOf(prefix)
  return idx === -1 ? 99 : idx
}

function groupPlaceholders(items: PlaceholderDef[], groupLabels: Record<string, string> = {}): PlaceholderGroup[] {
  const groupsMap: Record<string, PlaceholderGroup> = {}

  items.forEach((p) => {
    if (!p) return
    const key = String(p.key || '').toLowerCase()
    const prefix = key.includes('.') ? key.split('.')[0]! : 'other'
    const groupTitle = groupLabels[prefix] || (prefix.charAt(0).toUpperCase() + prefix.slice(1))

    if (!groupsMap[prefix]) {
      groupsMap[prefix] = { title: groupTitle, items: [], order: getGroupOrder(prefix) }
    }
    groupsMap[prefix]!.items.push(p)
  })

  return Object.values(groupsMap)
    .filter(g => g.items.length > 0)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'nl'))
    .map(g => {
      g.items.sort((a, b) => (a.label || '').localeCompare(b.label || '', 'nl'))
      return g
    })
}

class PlaceholderAutocompleteView {
  private editor: unknown
  private extension: { options: PlaceholderAutocompleteOptions }
  private view: EditorView
  private dom: HTMLDivElement
  private lastRenderedKey = ''

  constructor(editor: unknown, extension: { options: PlaceholderAutocompleteOptions }, view: EditorView) {
    this.editor = editor
    this.extension = extension
    this.view = view
    this.dom = document.createElement('div')
    this.dom.className = 'PdfPlaceholderAutocomplete'
    this.dom.style.display = 'none'
    document.body.appendChild(this.dom)
    this.update(view)
  }

  update(view: EditorView): void {
    const state = pluginKey.getState(view.state) as AutocompleteState | undefined
    if (!state?.active) {
      if (this.dom.style.display !== 'none') {
        this.dom.style.display = 'none'
        this.lastRenderedKey = ''
      }
      return
    }

    const placeholders = this.extension.options.placeholders || []
    const groupLabels = this.extension.options.groupLabels || {}
    const filtered = filterPlaceholders(placeholders, state.query)
    const groups = groupPlaceholders(filtered, groupLabels)

    if (groups.length === 0) {
      this.dom.style.display = 'none'
      return
    }

    const renderKey = JSON.stringify({ q: state.query, g: state.selectedGroupIndex, s: state.selectedIndex, count: filtered.length })
    if (renderKey !== this.lastRenderedKey) {
      this.render(groups, state.selectedGroupIndex, state.selectedIndex)
      this.lastRenderedKey = renderKey
    }

    this.dom.style.display = 'flex'

    if (state.endPosition !== null) {
      const coords = view.coordsAtPos(state.endPosition)
      requestAnimationFrame(() => {
        const rect = this.dom.getBoundingClientRect()
        const vh = window.innerHeight
        const vw = window.innerWidth

        let left = coords.left
        let top = coords.bottom + 4

        if (left + rect.width > vw) left = vw - rect.width - 10
        if (top + rect.height > vh) top = coords.top - rect.height - 4

        this.dom.style.position = 'fixed'
        this.dom.style.left = `${Math.max(10, left)}px`
        this.dom.style.top = `${Math.max(10, top)}px`
        this.dom.style.zIndex = '1000000'
      })
    }
  }

  private render(groups: PlaceholderGroup[], selectedGroupIndex: number, selectedIndex: number): void {
    this.dom.innerHTML = ''

    const groupTabs = document.createElement('div')
    groupTabs.className = 'PdfPlaceholderAutocomplete__groups'
    this.dom.appendChild(groupTabs)

    groups.forEach((group, gIdx) => {
      const isGroupSelected = gIdx === selectedGroupIndex
      const tab = document.createElement('div')
      tab.className = `PdfPlaceholderAutocomplete__group-item ${isGroupSelected ? 'is-selected' : ''}`

      const titleSpan = document.createElement('span')
      titleSpan.className = 'PdfPlaceholderAutocomplete__group-title'
      titleSpan.textContent = group.title
      tab.appendChild(titleSpan)

      tab.addEventListener('mousedown', (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (gIdx !== selectedGroupIndex) {
          const tr = this.view.state.tr.setMeta('placeholderAutocomplete', { type: 'updateIndex', groupIndex: gIdx, index: 0 })
          this.view.dispatch(tr)
        }
      })

      groupTabs.appendChild(tab)
    })

    const activeGroup = groups[selectedGroupIndex]
    if (!activeGroup) return

    const itemsList = document.createElement('div')
    itemsList.className = 'PdfPlaceholderAutocomplete__submenu is-visible'
    this.dom.appendChild(itemsList)

    activeGroup.items.forEach((item, sIdx) => {
      const isItemSelected = sIdx === selectedIndex
      const itemEl = document.createElement('div')
      itemEl.className = `PdfPlaceholderAutocomplete__item ${isItemSelected ? 'is-selected' : ''}`

      const mainDiv = document.createElement('div')
      mainDiv.className = 'PdfPlaceholderAutocomplete__item-main'

      const labelSpan = document.createElement('span')
      labelSpan.className = 'PdfPlaceholderAutocomplete__label'
      labelSpan.textContent = item.label || item.key
      mainDiv.appendChild(labelSpan)

      const keySpan = document.createElement('span')
      keySpan.className = 'PdfPlaceholderAutocomplete__key'
      keySpan.textContent = item.key
      mainDiv.appendChild(keySpan)

      itemEl.appendChild(mainDiv)

      itemEl.addEventListener('mousedown', (e) => {
        e.preventDefault()
        e.stopPropagation()
        const currentState = pluginKey.getState(this.view.state) as AutocompleteState | undefined
        if (!currentState) return

        const tr = this.view.state.tr
          .delete(currentState.position!, currentState.endPosition!)
          .setMeta('placeholderAutocomplete', { type: 'select' })
        this.view.dispatch(tr)

        if (this.extension.options.onSelect) {
          this.extension.options.onSelect(item, currentState.position!, currentState.position!)
        }
      })

      if (isItemSelected) {
        setTimeout(() => itemEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 0)
      }

      itemsList.appendChild(itemEl)
    })
  }

  destroy(): void {
    this.dom.remove()
  }
}

export const PlaceholderAutocomplete = Extension.create<PlaceholderAutocompleteOptions>({
  name: 'placeholderAutocomplete',

  addOptions() {
    return {
      placeholders: [],
      groupLabels: {},
      onSelect: null,
    }
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const extension = this

    return [
      new Plugin({
        key: pluginKey,
        state: {
          init(): AutocompleteState {
            return { active: false, query: '', selectedIndex: 0, selectedGroupIndex: 0, position: null, endPosition: null }
          },
          apply(tr, value, _oldState, newState): AutocompleteState {
            const meta = tr.getMeta('placeholderAutocomplete') as { type: string; groupIndex?: number; index?: number } | undefined
            const placeholders = extension.options.placeholders || []

            if (meta) {
              if (meta.type === 'select') return { ...value, active: false }
              if (meta.type === 'updateIndex') {
                return { ...value, selectedGroupIndex: meta.groupIndex ?? 0, selectedIndex: meta.index ?? 0 }
              }
            }

            const { selection } = newState
            if (!selection || !selection.empty) return { ...value, active: false }

            const { $from } = selection
            const lineStart = $from.start()
            const textBefore = newState.doc.textBetween(lineStart, $from.pos, '', '\0')
            const lastBracketIndex = textBefore.lastIndexOf('[[')

            if (lastBracketIndex !== -1) {
              const afterBrackets = textBefore.slice(lastBracketIndex + 2)
              if (!afterBrackets.includes(']]')) {
                const query = afterBrackets
                const filtered = filterPlaceholders(placeholders, query)

                if (filtered.length > 0) {
                  const bracketPos = lineStart + lastBracketIndex
                  let gIdx = value.selectedGroupIndex
                  let sIdx = value.selectedIndex

                  if (!value.active || query !== value.query) {
                    const groups = groupPlaceholders(filtered)
                    if (gIdx >= groups.length) { gIdx = 0; sIdx = 0 }
                    else if (groups[gIdx] && sIdx >= groups[gIdx]!.items.length) { sIdx = 0 }
                  }

                  return { active: true, query, selectedGroupIndex: gIdx, selectedIndex: sIdx, position: bracketPos, endPosition: $from.pos }
                }
              }
            }

            return { ...value, active: false }
          },
        },
        view(editorView: EditorView) {
          return new PlaceholderAutocompleteView(editor, extension, editorView)
        },
        props: {
          handleKeyDown(view: EditorView, event: KeyboardEvent): boolean {
            const state = pluginKey.getState(view.state) as AutocompleteState | undefined
            if (!state?.active) return false

            const placeholders = extension.options.placeholders || []
            const groupLabels = extension.options.groupLabels || {}
            const filtered = filterPlaceholders(placeholders, state.query)
            const groups = groupPlaceholders(filtered, groupLabels)
            if (groups.length === 0) return false

            if (event.key === 'ArrowDown') {
              event.preventDefault()
              const group = groups[state.selectedGroupIndex]!
              let gIdx = state.selectedGroupIndex
              let sIdx = state.selectedIndex + 1
              if (sIdx >= group.items.length) { gIdx = (gIdx + 1) % groups.length; sIdx = 0 }
              const tr = view.state.tr.setMeta('placeholderAutocomplete', { type: 'updateIndex', groupIndex: gIdx, index: sIdx })
              view.dispatch(tr)
              return true
            }

            if (event.key === 'ArrowUp') {
              event.preventDefault()
              let gIdx = state.selectedGroupIndex
              let sIdx = state.selectedIndex - 1
              if (sIdx < 0) { gIdx = gIdx <= 0 ? groups.length - 1 : gIdx - 1; sIdx = groups[gIdx]!.items.length - 1 }
              const tr = view.state.tr.setMeta('placeholderAutocomplete', { type: 'updateIndex', groupIndex: gIdx, index: sIdx })
              view.dispatch(tr)
              return true
            }

            if (event.key === 'Enter' || event.key === 'Tab') {
              event.preventDefault()
              const group = groups[state.selectedGroupIndex]
              const selected = group ? group.items[state.selectedIndex] : null
              if (selected) {
                const tr = view.state.tr
                  .delete(state.position!, state.endPosition!)
                  .setMeta('placeholderAutocomplete', { type: 'select' })
                view.dispatch(tr)
                if (extension.options.onSelect) {
                  extension.options.onSelect(selected, state.position!, state.position!)
                }
              }
              return true
            }

            if (event.key === 'Escape') {
              event.preventDefault()
              const tr = view.state.tr.setMeta('placeholderAutocomplete', { type: 'select' })
              view.dispatch(tr)
              return true
            }

            return false
          },
        },
      }),
    ]
  },
})
