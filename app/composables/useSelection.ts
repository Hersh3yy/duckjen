import type { Editor } from '@tiptap/vue-3'
import type { ShallowRef } from 'vue'

export interface RepeatContext {
  alias: string
  collection: string
  previewCount: number
  renderMode: string
  pluckField: string
  joinStyle: string
}

export interface ConditionalContext {
  activeBranchIndex: number
  branchCount: number
}

export interface ConditionalBranchContext {
  branchType: string
  expr: string
  isActive: boolean
}

export interface SelectionState {
  selectedNodeType: string | null
  selectedNodeAttrs: Record<string, unknown> | null
  isInRepeat: boolean
  repeatContext: RepeatContext | null
  isInConditional: boolean
  conditionalContext: ConditionalContext | null
  nearestBranchContext: ConditionalBranchContext | null
  nearestBlockType: string | null
  nearestBlockAttrs: Record<string, unknown> | null
  activeMarks: string[]
  isEmpty: boolean
}

export function useSelection(editor: ShallowRef<Editor | undefined> | Ref<Editor | undefined>) {
  const state = ref<SelectionState>({
    selectedNodeType: null,
    selectedNodeAttrs: null,
    isInRepeat: false,
    repeatContext: null,
    isInConditional: false,
    conditionalContext: null,
    nearestBranchContext: null,
    nearestBlockType: null,
    nearestBlockAttrs: null,
    activeMarks: [],
    isEmpty: true,
  })

  function updateFromEditor(ed: Editor): void {
    const { selection } = ed.state
    const { $from, empty } = selection

    let nodeType: string | null = null
    let nodeAttrs: Record<string, unknown> | null = null

    if ('node' in selection && (selection as { node: unknown }).node) {
      const sel = selection as { node: { type: { name: string }, attrs: Record<string, unknown> } }
      nodeType = sel.node.type.name
      nodeAttrs = { ...sel.node.attrs }
    }

    let inRepeat = false
    let repeatCtx: RepeatContext | null = null
    let inConditional = false
    let conditionalCtx: ConditionalContext | null = null
    let branchCtx: ConditionalBranchContext | null = null
    let nearestBlockType: string | null = null
    let nearestBlockAttrs: Record<string, unknown> | null = null

    for (let depth = $from.depth; depth >= 0; depth--) {
      const ancestor = $from.node(depth)
      const name = ancestor.type.name

      if (name === 'repeat' && !inRepeat) {
        inRepeat = true
        repeatCtx = {
          alias: (ancestor.attrs.item_alias as string) || 'item',
          collection: (ancestor.attrs.collection_expr as string) || '',
          previewCount: (ancestor.attrs.preview_count as number) || 3,
          renderMode: (ancestor.attrs.render_mode as string) || 'repeat',
          pluckField: (ancestor.attrs.pluck_field as string) || '',
          joinStyle: (ancestor.attrs.join_style as string) || 'join_nl',
        }
        if (!nearestBlockType) {
          nearestBlockType = 'repeat'
          nearestBlockAttrs = { ...ancestor.attrs }
        }
      }

      if (name === 'conditionalBranch' && !branchCtx) {
        branchCtx = {
          branchType: (ancestor.attrs.branchType as string) || 'if',
          expr: (ancestor.attrs.expr as string) || '',
          isActive: !!ancestor.attrs.isActive,
        }
      }

      if (name === 'conditional') {
        inConditional = true
        conditionalCtx = {
          activeBranchIndex: (ancestor.attrs.activeBranchIndex as number) ?? 0,
          branchCount: ancestor.childCount,
        }
        if (!nearestBlockType) {
          nearestBlockType = 'conditional'
          nearestBlockAttrs = { ...ancestor.attrs }
        }
      }
    }

    const marks: string[] = []
    if (ed.isActive('bold')) marks.push('bold')
    if (ed.isActive('italic')) marks.push('italic')
    if (ed.isActive('underline')) marks.push('underline')
    if (ed.isActive('strike')) marks.push('strike')
    if (ed.isActive('superscript')) marks.push('superscript')
    if (ed.isActive('subscript')) marks.push('subscript')
    if (ed.isActive('link')) marks.push('link')

    state.value = {
      selectedNodeType: nodeType,
      selectedNodeAttrs: nodeAttrs,
      isInRepeat: inRepeat,
      repeatContext: repeatCtx,
      isInConditional: inConditional,
      conditionalContext: conditionalCtx,
      nearestBranchContext: branchCtx,
      nearestBlockType: nearestBlockType,
      nearestBlockAttrs: nearestBlockAttrs,
      activeMarks: marks,
      isEmpty: empty,
    }
  }

  watch(editor, (ed) => {
    if (ed) {
      updateFromEditor(ed)
    }
  }, { immediate: true })

  return {
    state: computed(() => state.value),
    selectedNodeType: computed(() => state.value.selectedNodeType),
    selectedNodeAttrs: computed(() => state.value.selectedNodeAttrs),
    isInRepeat: computed(() => state.value.isInRepeat),
    repeatContext: computed(() => state.value.repeatContext),
    isInConditional: computed(() => state.value.isInConditional),
    conditionalContext: computed(() => state.value.conditionalContext),
    nearestBranchContext: computed(() => state.value.nearestBranchContext),
    nearestBlockType: computed(() => state.value.nearestBlockType),
    nearestBlockAttrs: computed(() => state.value.nearestBlockAttrs),
    activeMarks: computed(() => state.value.activeMarks),
    isEmpty: computed(() => state.value.isEmpty),
    updateFromEditor,
  }
}
