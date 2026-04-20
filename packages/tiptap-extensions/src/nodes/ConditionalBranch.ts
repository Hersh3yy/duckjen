import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ConditionalBranchView from '../node-views/ConditionalBranchView.vue'

export const ConditionalBranch = Node.create({
  name: 'conditionalBranch',
  group: 'conditionalBranch',
  content: 'block+',
  selectable: false,
  defining: true,

  addAttributes() {
    return {
      branchType: { default: 'if' },
      expr: { default: '' },
      expr_ui: { default: null },
      isActive: { default: false },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-conditional-branch]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, 'data-conditional-branch': '1' }, 0]
  },

  addNodeView() {
    return VueNodeViewRenderer(ConditionalBranchView)
  },
})
