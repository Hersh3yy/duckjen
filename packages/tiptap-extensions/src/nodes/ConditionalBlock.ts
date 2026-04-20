import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ConditionalBlockView from '../node-views/ConditionalBlockView.vue'

export interface ConditionalBlockOptions {
  placeholders: unknown[]
}

export const ConditionalBlock = Node.create<ConditionalBlockOptions>({
  name: 'conditionalBlock',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  draggable: true,
  whitespace: 'pre',

  addOptions() {
    return {
      placeholders: [],
    }
  },

  addAttributes() {
    return {
      name: { default: 'Voorwaarde' },
      activeBranchIndex: { default: 0 },
      branches_json: { default: '[]' },
    }
  },

  parseHTML() {
    return [
      { tag: 'span[data-conditional-block]' },
      { tag: 'div[data-conditional-block]' },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'span',
      {
        ...HTMLAttributes,
        'data-conditional-block': '1',
        class: `PdfTemplateEditorConditionalBlock ${(HTMLAttributes.class as string) || ''}`.trim(),
        contenteditable: 'false',
      },
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(ConditionalBlockView)
  },
})
