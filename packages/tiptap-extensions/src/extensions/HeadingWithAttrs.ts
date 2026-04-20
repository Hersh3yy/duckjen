import Heading from '@tiptap/extension-heading'

export const HeadingWithAttrs = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      textAlign: { default: 'left' },
    }
  },

  renderHTML({ HTMLAttributes, node }) {
    const level = Number(node?.attrs?.level || 1) as 1 | 2 | 3 | 4 | 5 | 6
    const variant = level === 1 ? 'h1' : 'h2'
    const align = String(HTMLAttributes?.textAlign || 'left')
    const cls = String(HTMLAttributes?.class || '').trim()
    const nextClass = `${cls} block-text variant-${variant} text-${align}`.trim()
    return [`h${level}`, { ...HTMLAttributes, class: nextClass }, 0]
  },
})
