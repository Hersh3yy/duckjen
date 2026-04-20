import TableHeader from '@tiptap/extension-table-header'

export const TableHeaderWithAttrs = TableHeader.extend({
  content: 'block+',

  addAttributes() {
    return {
      ...this.parent?.(),
      colspan: { default: 1 },
      rowspan: { default: 1 },
    }
  },

  renderHTML({ HTMLAttributes }) {
    const cellAttrs = { ...HTMLAttributes }
    if (cellAttrs.colspan === 1) delete cellAttrs.colspan
    if (cellAttrs.rowspan === 1) delete cellAttrs.rowspan
    return ['th', cellAttrs, 0]
  },
})
