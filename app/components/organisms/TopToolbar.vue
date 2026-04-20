<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import type { ShallowRef } from 'vue'

interface Props {
  templateName: string
  isPreviewMode: boolean
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
}

defineProps<Props>()
defineEmits<{
  'toggle-preview': []
  'toggle-sidebar': []
  'publish': []
}>()

const activeEditor = inject<ShallowRef<Editor | undefined>>('activeEditor')

function isActive(name: string, attrs?: Record<string, unknown>): boolean {
  return activeEditor?.value?.isActive(name, attrs) ?? false
}

function cmd(fn: (editor: Editor) => void): void {
  const ed = activeEditor?.value
  if (ed) fn(ed)
}
</script>

<template>
  <div class="flex flex-col bg-white border-b border-gray-200">
    <div class="flex items-center justify-between h-12 px-4">
      <div class="flex items-center gap-3">
        <button
          class="p-1.5 rounded hover:bg-gray-100 text-gray-500 lg:hidden"
          @click="$emit('toggle-sidebar')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <NuxtLink to="/" class="text-gray-400 hover:text-gray-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </NuxtLink>
        <h1 class="text-sm font-semibold text-gray-900 truncate max-w-xs lg:max-w-md">
          {{ templateName }}
        </h1>
        <AtomsStatusDot :status="saveStatus" />
      </div>

      <div class="flex items-center gap-2">
        <AtomsAppButton
          :variant="isPreviewMode ? 'primary' : 'ghost'"
          size="sm"
          @click="$emit('toggle-preview')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {{ isPreviewMode ? 'Edit' : 'Preview' }}
        </AtomsAppButton>

        <AtomsAppButton variant="primary" size="sm" @click="$emit('publish')">
          Publish
        </AtomsAppButton>
      </div>
    </div>

    <!-- Formatting toolbar -->
    <div class="flex items-center gap-0.5 px-4 pb-2 flex-wrap">
      <!-- Undo / Redo -->
      <button
        class="toolbar-btn"
        title="Undo"
        @click="cmd(e => e.chain().focus().undo().run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a4 4 0 014 4v0a4 4 0 01-4 4H3" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M7 6l-4 4 4 4" />
        </svg>
      </button>
      <button
        class="toolbar-btn"
        title="Redo"
        @click="cmd(e => e.chain().focus().redo().run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 10H11a4 4 0 00-4 4v0a4 4 0 004 4h10" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 6l4 4-4 4" />
        </svg>
      </button>

      <div class="toolbar-divider" />

      <!-- Text formatting -->
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('bold') }"
        title="Bold"
        @click="cmd(e => e.chain().focus().toggleBold().run())"
      >
        <strong class="text-sm">B</strong>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('italic') }"
        title="Italic"
        @click="cmd(e => e.chain().focus().toggleItalic().run())"
      >
        <em class="text-sm">I</em>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('underline') }"
        title="Underline"
        @click="cmd(e => e.chain().focus().toggleUnderline().run())"
      >
        <u class="text-sm">U</u>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('strike') }"
        title="Strikethrough"
        @click="cmd(e => e.chain().focus().toggleStrike().run())"
      >
        <s class="text-sm">S</s>
      </button>

      <div class="toolbar-divider" />

      <!-- Headings -->
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('heading', { level: 1 }) }"
        title="Heading 1"
        @click="cmd(e => e.chain().focus().toggleHeading({ level: 1 }).run())"
      >
        <span class="text-xs font-bold">H1</span>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('heading', { level: 2 }) }"
        title="Heading 2"
        @click="cmd(e => e.chain().focus().toggleHeading({ level: 2 }).run())"
      >
        <span class="text-xs font-bold">H2</span>
      </button>

      <div class="toolbar-divider" />

      <!-- Lists -->
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('bulletList') }"
        title="Bullet List"
        @click="cmd(e => e.chain().focus().toggleBulletList().run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="1.5" cy="6" r="1" fill="currentColor" stroke="none" />
          <circle cx="1.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="1.5" cy="18" r="1" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('orderedList') }"
        title="Ordered List"
        @click="cmd(e => e.chain().focus().toggleOrderedList().run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 6h13M8 12h13M8 18h13" />
          <text x="1" y="8" font-size="7" fill="currentColor" stroke="none" font-family="sans-serif">1</text>
          <text x="1" y="14" font-size="7" fill="currentColor" stroke="none" font-family="sans-serif">2</text>
          <text x="1" y="20" font-size="7" fill="currentColor" stroke="none" font-family="sans-serif">3</text>
        </svg>
      </button>

      <div class="toolbar-divider" />

      <!-- Text align -->
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('paragraph', { textAlign: 'left' }) }"
        title="Align Left"
        @click="cmd(e => e.chain().focus().setTextAlign('left').run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" d="M3 6h18M3 12h12M3 18h16" />
        </svg>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('paragraph', { textAlign: 'center' }) }"
        title="Align Center"
        @click="cmd(e => e.chain().focus().setTextAlign('center').run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" d="M3 6h18M6 12h12M4 18h16" />
        </svg>
      </button>
      <button
        class="toolbar-btn"
        :class="{ 'is-active': isActive('paragraph', { textAlign: 'right' }) }"
        title="Align Right"
        @click="cmd(e => e.chain().focus().setTextAlign('right').run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" d="M3 6h18M9 12h12M5 18h16" />
        </svg>
      </button>

      <div class="toolbar-divider" />

      <!-- Insert table -->
      <button
        class="toolbar-btn"
        title="Insert Table"
        @click="cmd(e => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
        </svg>
      </button>

      <!-- Horizontal rule -->
      <button
        class="toolbar-btn"
        title="Horizontal Rule"
        @click="cmd(e => e.chain().focus().setHorizontalRule().run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" d="M3 12h18" />
        </svg>
      </button>

      <div class="toolbar-divider" />

      <!-- Insert Conditional -->
      <button
        class="toolbar-btn toolbar-btn--labeled"
        title="Insert Conditional (IF/ELSE)"
        @click="cmd(e => e.chain().focus().insertContent({
          type: 'conditional',
          attrs: { activeBranchIndex: 0 },
          content: [
            { type: 'conditionalBranch', attrs: { branchType: 'if', expr: '', isActive: true }, content: [{ type: 'paragraph' }] },
            { type: 'conditionalBranch', attrs: { branchType: 'else', expr: '', isActive: false }, content: [{ type: 'paragraph' }] },
          ],
        }).run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
        <span class="toolbar-btn__label">IF</span>
      </button>

      <!-- Insert Repeat -->
      <button
        class="toolbar-btn toolbar-btn--labeled"
        title="Insert Repeat Block"
        @click="cmd(e => e.chain().focus().insertContent({
          type: 'repeat',
          attrs: { collection_expr: '', item_alias: 'item', preview_count: 3, render_mode: 'repeat' },
          content: [{ type: 'paragraph' }],
        }).run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span class="toolbar-btn__label">RPT</span>
      </button>

      <!-- Insert Signature -->
      <button
        class="toolbar-btn toolbar-btn--labeled"
        title="Insert Signature Block"
        @click="cmd(e => e.chain().focus().insertContent({
          type: 'signature',
          attrs: { label: 'Handtekening', columns: 1, show_date: true },
        }).run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
        <span class="toolbar-btn__label">SIG</span>
      </button>

      <!-- Insert Inline Conditional -->
      <button
        class="toolbar-btn toolbar-btn--labeled"
        title="Insert Inline Conditional"
        @click="cmd(e => e.chain().focus().insertContent({
          type: 'conditionalBlock',
          attrs: { name: 'Voorwaarde', activeBranchIndex: 0, branches_json: '[]' },
        }).run())"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        <span class="toolbar-btn__label">CND</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  color: #6b7280;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
  background: none;
}

.toolbar-btn:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.toolbar-btn.is-active {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.toolbar-btn--labeled {
  width: auto;
  padding: 0 6px;
  gap: 2px;
}

.toolbar-btn__label {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background-color: #e5e7eb;
  margin: 0 4px;
}
</style>
