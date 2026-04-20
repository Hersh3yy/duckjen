import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import SignatureView from '../node-views/SignatureView.vue'

export const Signature = Node.create({
  name: 'signature',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      label: { default: 'Handtekening' },
      role_key: { default: '' },
      name_exprs: { default: [] },
      subtitle_exprs: { default: [] },
      signature_asset_exprs: { default: [] },
      footer_exprs: { default: [] },
      date_expr: { default: '' },
      show_date: { default: true },
      show_dotted_line: { default: false },
      private_text: { default: '' },
      auto_source: { default: '' },
      columns: { default: 1 },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-signature]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, 'data-signature': '1' }]
  },

  addNodeView() {
    return VueNodeViewRenderer(SignatureView)
  },
})
