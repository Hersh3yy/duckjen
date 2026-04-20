import Paragraph from '@tiptap/extension-paragraph'

export const ParagraphWithAttrs = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      textAlign: { default: 'left' },
      variant: { default: 'paragraph' },
    }
  },

  renderHTML({ HTMLAttributes }) {
    const variant = String(HTMLAttributes?.variant || 'paragraph')
    const align = String(HTMLAttributes?.textAlign || 'left')
    const cls = String(HTMLAttributes?.class || '').trim()
    const nextClass = `${cls} block-text variant-${variant} text-${align}`.trim()
    return ['p', { ...HTMLAttributes, class: nextClass }, 0]
  },
})
