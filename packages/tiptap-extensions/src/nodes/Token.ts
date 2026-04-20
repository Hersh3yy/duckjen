import { Node } from '@tiptap/core'

export interface TokenAttributes {
  expr: string
  label: string
  format: string | null
  value_type: string | null
  render_as_list: boolean
  list_type: 'bulletList' | 'orderedList'
  list_style: string | null
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
  superscript: boolean
  subscript: boolean
}

export const Token = Node.create({
  name: 'token',
  inline: true,
  group: 'inline',
  atom: true,
  selectable: true,
  whitespace: 'pre',

  addAttributes() {
    return {
      expr: { default: '' },
      label: { default: '' },
      format: { default: null },
      value_type: { default: null },
      render_as_list: { default: false },
      list_type: { default: 'bulletList' },
      list_style: { default: null },
      bold: { default: false },
      italic: { default: false },
      underline: { default: false },
      strike: { default: false },
      superscript: { default: false },
      subscript: { default: false },
    }
  },

  parseHTML() {
    return [{
      tag: 'span[data-token-expr]',
      getAttrs: (dom) => {
        const el = dom as HTMLElement
        return {
          expr: el.getAttribute('data-token-expr'),
          label: el.innerText,
          format: el.getAttribute('data-token-format'),
          value_type: el.getAttribute('data-token-type'),
          render_as_list: el.getAttribute('data-token-render-as-list') === 'true',
          list_type: el.getAttribute('data-token-list-type') || 'bulletList',
          list_style: el.getAttribute('data-token-list-style') || null,
          bold: el.getAttribute('data-token-bold') === 'true',
          italic: el.getAttribute('data-token-italic') === 'true',
          underline: el.getAttribute('data-token-underline') === 'true',
          strike: el.getAttribute('data-token-strike') === 'true',
          superscript: el.getAttribute('data-token-superscript') === 'true',
          subscript: el.getAttribute('data-token-subscript') === 'true',
        }
      },
    }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const expr = (node.attrs.expr as string) || ''
    const label = (node.attrs.label as string) || expr
    const { bold, italic, underline, strike, superscript, subscript } = node.attrs as TokenAttributes
    const isSmart = expr.startsWith('smart.')

    let classes = `PdfTemplateEditorToken ${(HTMLAttributes.class as string) || ''}`
    if (bold) classes += ' is-bold'
    if (italic) classes += ' is-italic'
    if (underline) classes += ' is-underline'
    if (strike) classes += ' is-strike'
    if (superscript) classes += ' is-superscript'
    if (subscript) classes += ' is-subscript'
    if (isSmart) classes += ' PdfToken--smart'

    const attrs: Record<string, string> = {
      ...HTMLAttributes,
      'data-token-expr': expr,
      'data-token-format': (node.attrs.format as string) || '',
      'data-token-type': (node.attrs.value_type as string) || '',
      'data-token-render-as-list': node.attrs.render_as_list ? 'true' : 'false',
      'data-token-list-type': (node.attrs.list_type as string) || 'bulletList',
      'data-token-list-style': (node.attrs.list_style as string) || '',
      'data-token-bold': bold ? 'true' : 'false',
      'data-token-italic': italic ? 'true' : 'false',
      'data-token-underline': underline ? 'true' : 'false',
      'data-token-strike': strike ? 'true' : 'false',
      'data-token-superscript': superscript ? 'true' : 'false',
      'data-token-subscript': subscript ? 'true' : 'false',
      class: classes.trim(),
      contenteditable: 'false',
    }

    if (isSmart) {
      attrs['data-smart'] = '1'
    }

    return ['span', attrs, label]
  },
})
