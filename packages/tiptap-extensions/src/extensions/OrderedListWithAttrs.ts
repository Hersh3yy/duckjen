import OrderedList from '@tiptap/extension-ordered-list'

export const OrderedListWithAttrs = OrderedList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      list_style: { default: 'decimal' },
    }
  },

  renderHTML({ HTMLAttributes }) {
    const style = String(HTMLAttributes?.list_style || 'decimal')
    const cls = String(HTMLAttributes?.class || '').trim()
    const nextClass = `${cls} list-${style}`.trim()
    return ['div', { class: 'block-list' }, ['ol', { ...HTMLAttributes, class: nextClass, 'data-list-style': style }, 0]]
  },
})
