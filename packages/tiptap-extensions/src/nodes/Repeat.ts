import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import RepeatView from '../node-views/RepeatView.vue'

export const Repeat = Node.create({
  name: 'repeat',
  group: 'block',
  content: 'block+',
  selectable: true,
  defining: true,

  addAttributes() {
    return {
      collection_expr: { default: '' },
      item_alias: { default: 'item' },
      preview_count: { default: 3 },
      render_mode: { default: 'repeat' },
      pluck_field: { default: '' },
      join_style: { default: 'join_nl' },
    }
  },

  parseHTML() {
    return [{ tag: 'section[data-repeat]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['section', { ...HTMLAttributes, 'data-repeat': '1' }, 0]
  },

  addNodeView() {
    return VueNodeViewRenderer(RepeatView)
  },
})
