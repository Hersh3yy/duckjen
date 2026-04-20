import BulletList from '@tiptap/extension-bullet-list'

export const BulletListWithAttrs = BulletList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      list_style: { default: 'bullet' },
    }
  },

  renderHTML({ HTMLAttributes }) {
    const style = String(HTMLAttributes?.list_style || 'bullet')
    const cls = String(HTMLAttributes?.class || '').trim()
    const nextClass = `${cls} list-${style}`.trim()
    return ['div', { class: 'block-list' }, ['ul', { ...HTMLAttributes, class: nextClass, 'data-list-style': style }, 0]]
  },
})
