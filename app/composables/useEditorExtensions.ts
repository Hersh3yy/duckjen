import { useEditor, type Editor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Superscript from '@tiptap/extension-superscript'
import Subscript from '@tiptap/extension-subscript'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import { TextStyle } from '@tiptap/extension-text-style'
import TableRow from '@tiptap/extension-table-row'
import { HardBreak } from '@tiptap/extension-hard-break'
import type { ShallowRef, Ref } from 'vue'
import type { ProseMirrorDoc } from '../../shared/types/prosemirror'
import type { PlaceholderItem } from '../../shared/types/placeholder'

import {
  Token,
  Conditional,
  ConditionalBranch,
  ConditionalBlock,
  Repeat,
  Signature,
  PageBreak,
  ImageWithAttrs,
  ParagraphWithAttrs,
  HeadingWithAttrs,
  TableWithAttrs,
  TableCellWithAttrs,
  TableHeaderWithAttrs,
  OrderedListWithAttrs,
  BulletListWithAttrs,
  PlaceholderAutocomplete,
  BrokenTokenHighlight,
} from '@febo/tiptap-extensions'

interface EditorExtensionsOptions {
  content: Ref<ProseMirrorDoc | undefined>
  placeholders?: Ref<PlaceholderItem[]>
  editable?: Ref<boolean>
  onUpdate?: (json: ProseMirrorDoc) => void
  onSelectionUpdate?: (editor: Editor) => void
  onFocus?: () => void
  onPlaceholderSelect?: (item: { key: string; label?: string }, from: number, to: number) => void
}

export function useEditorExtensions(options: EditorExtensionsOptions): {
  editor: ShallowRef<Editor | undefined>
} {
  let initializing = true

  const editor = useEditor({
    immediatelyRender: false,
    editable: options.editable?.value ?? true,
    content: (options.content.value as Record<string, unknown> | undefined) ?? { type: 'doc', content: [{ type: 'paragraph' }] },
    extensions: [
      StarterKit.configure({
        paragraph: false,
        heading: false,
        orderedList: false,
        bulletList: false,
        hardBreak: false,
      }),
      ParagraphWithAttrs,
      HeadingWithAttrs,
      OrderedListWithAttrs,
      BulletListWithAttrs,
      HardBreak,
      Underline,
      Superscript,
      Subscript,
      TextStyle,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
      }),
      TableWithAttrs.configure({
        resizable: true,
      }),
      TableRow,
      TableCellWithAttrs,
      TableHeaderWithAttrs,
      Token,
      Conditional,
      ConditionalBranch,
      ConditionalBlock.configure({
        placeholders: options.placeholders?.value ?? [],
      }),
      Repeat,
      Signature,
      PageBreak,
      ImageWithAttrs,
      PlaceholderAutocomplete.configure({
        placeholders: (options.placeholders?.value ?? []).map(p => ({
          key: p.key,
          label: p.label,
        })),
        groupLabels: {},
        onSelect: options.onPlaceholderSelect ?? null,
      }),
      BrokenTokenHighlight.configure({
        placeholders: (options.placeholders?.value ?? []).map(p => ({
          key: p.key,
          path_expression: p.key,
          value_type: p.valueType ?? undefined,
        })),
      }),
    ],
    onCreate() {
      initializing = false
    },
    onUpdate({ editor: ed }) {
      if (initializing) return
      if (options.onUpdate) {
        options.onUpdate(ed.getJSON() as unknown as ProseMirrorDoc)
      }
    },
    onSelectionUpdate({ editor: ed }) {
      if (options.onSelectionUpdate) {
        options.onSelectionUpdate(ed as unknown as Editor)
      }
    },
    onFocus() {
      if (options.onFocus) {
        options.onFocus()
      }
    },
  })

  if (options.editable) {
    watch(options.editable, (val) => {
      editor.value?.setEditable(val)
    })
  }

  watch(options.content, (newContent) => {
    if (!editor.value || !newContent) return
    const current = JSON.stringify(editor.value.getJSON())
    const incoming = JSON.stringify(newContent)
    if (current !== incoming) {
      editor.value.commands.setContent(newContent as Record<string, unknown>, false)
    }
  })

  if (options.placeholders) {
    watch(options.placeholders, (newPlaceholders) => {
      if (!editor.value) return
      const ext = editor.value.extensionManager.extensions.find(e => e.name === 'conditionalBlock')
      if (ext) {
        ext.options.placeholders = newPlaceholders
      }
    })
  }

  return { editor }
}
