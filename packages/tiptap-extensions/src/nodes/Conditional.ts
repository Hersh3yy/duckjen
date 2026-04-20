import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ConditionalView from '../node-views/ConditionalView.vue'

export const Conditional = Node.create({
  name: 'conditional',
  group: 'block',
  content: 'conditionalBranch+',
  selectable: true,
  defining: true,

  addAttributes() {
    return {
      activeBranchIndex: { default: 0 },
    }
  },

  parseHTML() {
    return [{ tag: 'section[data-conditional]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['section', { ...HTMLAttributes, 'data-conditional': '1' }, 0]
  },

  addNodeView() {
    return VueNodeViewRenderer(ConditionalView)
  },
})
