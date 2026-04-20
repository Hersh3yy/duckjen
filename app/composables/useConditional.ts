import type { Editor } from '@tiptap/vue-3'
import type { ShallowRef } from 'vue'

export interface BranchInfo {
  readonly index: number
  readonly pos: number
  readonly branchType: 'if' | 'elseif' | 'else'
  readonly expr: string
  readonly exprUi: unknown
  readonly isActive: boolean
}

export interface ConditionalEditorState {
  readonly pos: number | null
  readonly activeBranchIndex: number
  readonly branches: readonly BranchInfo[]
}

interface PmNodeLike {
  type: { name: string }
  attrs: Record<string, unknown>
  childCount: number
  nodeSize: number
  forEach: (fn: (child: PmNodeLike, offset: number, index: number) => void) => void
}

/**
 * Composable for conditional block CRUD operations.
 * Tracks the conditional ancestor at the current cursor position and
 * exposes methods to mutate branch attributes, add/remove branches,
 * and toggle the active preview branch.
 *
 * Call `updateFromEditor(ed)` on every selection update to keep state fresh.
 */
export function useConditional(editor: ShallowRef<Editor | undefined> | Ref<Editor | undefined>) {
  const conditionalState = ref<ConditionalEditorState>({
    pos: null,
    activeBranchIndex: 0,
    branches: [],
  })

  function findConditionalFromSelection(ed: Editor): { pos: number; node: PmNodeLike } | null {
    const { selection } = ed.state

    if ('node' in selection) {
      const sel = selection as unknown as { node: { type: { name: string } }; from: number }
      if (sel.node?.type?.name === 'conditional') {
        const node = ed.state.doc.nodeAt(sel.from) as PmNodeLike | null
        return node ? { pos: sel.from, node } : null
      }
    }

    const { $from } = selection
    for (let depth = $from.depth; depth >= 0; depth--) {
      const ancestor = $from.node(depth) as unknown as PmNodeLike
      if (ancestor.type.name === 'conditional') {
        return { node: ancestor, pos: $from.before(depth) }
      }
    }

    return null
  }

  function enumerateBranches(conditionalNode: PmNodeLike, conditionalPos: number): BranchInfo[] {
    const branches: BranchInfo[] = []
    conditionalNode.forEach((child, offset, index) => {
      if (child.type.name === 'conditionalBranch') {
        branches.push({
          index,
          pos: conditionalPos + 1 + offset,
          branchType: (child.attrs.branchType as BranchInfo['branchType']) || 'if',
          expr: (child.attrs.expr as string) || '',
          exprUi: child.attrs.expr_ui ?? null,
          isActive: !!child.attrs.isActive,
        })
      }
    })
    return branches
  }

  function updateFromEditor(ed: Editor): void {
    const found = findConditionalFromSelection(ed)
    if (!found || !found.node) {
      conditionalState.value = { pos: null, activeBranchIndex: 0, branches: [] }
      return
    }

    conditionalState.value = {
      pos: found.pos,
      activeBranchIndex: (found.node.attrs.activeBranchIndex as number) ?? 0,
      branches: enumerateBranches(found.node, found.pos),
    }
  }

  /**
   * Update a branch's expression string. No-op for ELSE branches.
   * Dispatches directly (no focus steal) so the inspector input stays active.
   */
  function setBranchExpression(branchIndex: number, expr: string): void {
    const ed = editor.value
    if (!ed || conditionalState.value.pos === null) return

    const branch = conditionalState.value.branches[branchIndex]
    if (!branch || branch.branchType === 'else') return

    const { tr } = ed.state
    const node = tr.doc.nodeAt(branch.pos)
    if (!node || node.type.name !== 'conditionalBranch') return

    tr.setNodeMarkup(branch.pos, null, { ...node.attrs, expr })
    ed.view.dispatch(tr)
    updateFromEditor(ed)
  }

  /**
   * Insert a new ELSE IF branch before the ELSE branch.
   */
  function addElseIfBranch(): void {
    const ed = editor.value
    if (!ed || conditionalState.value.pos === null) return

    const pos = conditionalState.value.pos
    const conditionalNode = ed.state.doc.nodeAt(pos)
    if (!conditionalNode) return

    let elseBranchOffset: number | null = null
    ;(conditionalNode as unknown as PmNodeLike).forEach((child, offset) => {
      if (child.type.name === 'conditionalBranch' && child.attrs.branchType === 'else') {
        elseBranchOffset = offset
      }
    })
    if (elseBranchOffset === null) return

    const elseBranchPos = pos + 1 + elseBranchOffset
    const { schema } = ed.state
    const branchNodeType = schema.nodes.conditionalBranch
    const paragraphType = schema.nodes.paragraph
    if (!branchNodeType || !paragraphType) return

    const newBranch = branchNodeType.create(
      { branchType: 'elseif', expr: '', expr_ui: null, isActive: false },
      [paragraphType.create()],
    )

    const { tr } = ed.state
    tr.insert(elseBranchPos, newBranch)
    ed.view.dispatch(tr)
    updateFromEditor(ed)
  }

  /**
   * Remove an ELSE IF branch. Cannot remove the IF or final ELSE, and
   * the conditional must always have at least 2 branches.
   */
  function removeBranch(branchIndex: number): void {
    const ed = editor.value
    if (!ed || conditionalState.value.pos === null) return

    const { branches } = conditionalState.value
    if (branches.length <= 2) return

    const branch = branches[branchIndex]
    if (!branch || branch.branchType === 'if' || branch.branchType === 'else') return

    const node = ed.state.doc.nodeAt(branch.pos)
    if (!node) return

    const { tr } = ed.state
    tr.delete(branch.pos, branch.pos + node.nodeSize)
    ed.view.dispatch(tr)
    updateFromEditor(ed)
  }

  /**
   * Set which branch is "active" for preview rendering.
   */
  function setActiveBranch(index: number): void {
    const ed = editor.value
    if (!ed || conditionalState.value.pos === null) return

    const pos = conditionalState.value.pos
    const node = ed.state.doc.nodeAt(pos)
    if (!node || node.type.name !== 'conditional') return

    const { tr } = ed.state
    tr.setNodeMarkup(pos, null, { ...node.attrs, activeBranchIndex: index })
    ed.view.dispatch(tr)
    updateFromEditor(ed)
  }

  return {
    state: computed(() => conditionalState.value),
    branches: computed(() => conditionalState.value.branches),
    conditionalPos: computed(() => conditionalState.value.pos),
    activeBranchIndex: computed(() => conditionalState.value.activeBranchIndex),
    isInConditional: computed(() => conditionalState.value.pos !== null),
    setBranchExpression,
    addElseIfBranch,
    removeBranch,
    setActiveBranch,
    updateFromEditor,
  }
}

/**
 * Composable for editing repeat block attributes (collection, alias, preview count).
 * Dispatches transactions directly without stealing focus from the inspector inputs.
 */
export function useRepeatEditor(editor: ShallowRef<Editor | undefined> | Ref<Editor | undefined>) {
  const repeatPos = ref<number | null>(null)

  function updateFromEditor(ed: Editor): void {
    const { $from } = ed.state.selection
    for (let depth = $from.depth; depth >= 0; depth--) {
      if ($from.node(depth).type.name === 'repeat') {
        repeatPos.value = $from.before(depth)
        return
      }
    }
    repeatPos.value = null
  }

  function updateAttr(key: string, value: unknown): void {
    const ed = editor.value
    if (!ed || repeatPos.value === null) return

    const pos = repeatPos.value
    const node = ed.state.doc.nodeAt(pos)
    if (!node || node.type.name !== 'repeat') return

    const { tr } = ed.state
    tr.setNodeMarkup(pos, null, { ...node.attrs, [key]: value })
    ed.view.dispatch(tr)
  }

  return {
    repeatPos: computed(() => repeatPos.value),
    isInRepeat: computed(() => repeatPos.value !== null),
    updateFromEditor,
    updateAttr,
  }
}
