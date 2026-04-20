import type { Editor } from '@tiptap/vue-3'
import type { ShallowRef } from 'vue'

export function useRepeatContext(editor: ShallowRef<Editor | undefined> | Ref<Editor | undefined>) {
  const isInRepeat = ref(false)
  const repeatAlias = ref<string | null>(null)
  const repeatCollection = ref<string | null>(null)
  const scopedFields = ref<string[]>([])

  function update(ed: Editor): void {
    const { $from } = ed.state.selection

    isInRepeat.value = false
    repeatAlias.value = null
    repeatCollection.value = null
    scopedFields.value = []

    for (let depth = $from.depth; depth >= 0; depth--) {
      const ancestor = $from.node(depth)
      if (ancestor.type.name === 'repeat') {
        isInRepeat.value = true
        repeatAlias.value = (ancestor.attrs.item_alias as string) || 'item'
        repeatCollection.value = (ancestor.attrs.collection_expr as string) || ''

        const alias = repeatAlias.value
        scopedFields.value = [
          `${alias}.id`,
          `${alias}.index`,
          `${alias}.count`,
        ]
        break
      }
    }
  }

  watch(editor, (ed) => {
    if (ed) update(ed)
  }, { immediate: true })

  return {
    isInRepeat: computed(() => isInRepeat.value),
    repeatAlias: computed(() => repeatAlias.value),
    repeatCollection: computed(() => repeatCollection.value),
    scopedFields: computed(() => scopedFields.value),
    update,
  }
}
