import { Table } from '@tiptap/extension-table'
import { TableView } from '@tiptap/extension-table'
import type { Node as PmNode } from '@tiptap/pm/model'

class PdfTemplateTableView extends TableView {
  constructor(node: PmNode, cellMinWidth: number) {
    super(node, cellMinWidth)
    this.dom.className = 'tableWrapper block-table'
    this._applyPreset(node)
  }

  override update(node: PmNode): boolean {
    const ok = super.update(node)
    if (!ok) return false
    this._applyPreset(node)
    return true
  }

  private _applyPreset(node: PmNode): void {
    try {
      const preset = String(node?.attrs?.table_preset || 'default')
      const cls = String(this.table.className || '').trim()
      const cleaned = cls
        .split(/\s+/)
        .filter((c) => c && !c.startsWith('table-'))
        .join(' ')
      this.table.className = `${cleaned} table-${preset}`.trim()
    } catch {
      // Silently ignore — defensive against missing DOM
    }
  }
}

export const TableWithAttrs = Table.extend({
  addOptions() {
    return {
      ...(this.parent?.() ?? {}),
      View: PdfTemplateTableView as any,
    } as any
  },

  addAttributes() {
    return {
      ...this.parent?.(),
      table_preset: { default: 'default' },
    }
  },

  renderHTML({ HTMLAttributes }) {
    const preset = String(HTMLAttributes?.table_preset || 'default')
    const cls = String(HTMLAttributes?.class || '').trim()
    const nextClass = `${cls} table-${preset}`.trim()
    return ['div', { class: 'tableWrapper block-table' }, ['table', { ...HTMLAttributes, class: nextClass }, 0]]
  },
})
