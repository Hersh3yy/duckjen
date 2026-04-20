<script setup lang="ts">
import type { TemplatePage } from '../../../shared/types/prosemirror'
import type { PlaceholderItem } from '../../../shared/types/placeholder'

interface Props {
  pages: readonly TemplatePage[]
  selectedPageId: string | null
  placeholders: PlaceholderItem[]
  open?: boolean
}

withDefaults(defineProps<Props>(), {
  open: true,
})

defineEmits<{
  'select-page': [pageId: string]
  'insert-placeholder': [expr: string]
  close: []
}>()

const activeTab = ref<'pages' | 'fields'>('pages')
const searchQuery = ref('')

const filteredPlaceholders = computed(() => {
  const props = getCurrentInstance()?.props as unknown as Props
  if (!props) return []
  const q = searchQuery.value.toLowerCase()
  if (!q) return props.placeholders
  return props.placeholders.filter(p =>
    p.label.toLowerCase().includes(q) || p.key.toLowerCase().includes(q),
  )
})

const placeholderGroups = computed(() => {
  const groups: Record<string, PlaceholderItem[]> = {}
  for (const p of filteredPlaceholders.value) {
    const label = p.groupLabel || 'Overig'
    if (!groups[label]) groups[label] = []
    groups[label]!.push(p)
  }
  return groups
})
</script>

<template>
  <aside
    class="w-64 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden"
    :class="open ? '' : 'hidden lg:flex'"
  >
    <div class="flex border-b border-gray-200">
      <button
        class="flex-1 text-xs font-medium py-2.5 text-center transition-colors"
        :class="activeTab === 'pages'
          ? 'text-blue-600 border-b-2 border-blue-600'
          : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'pages'"
      >
        Pages ({{ pages.length }})
      </button>
      <button
        class="flex-1 text-xs font-medium py-2.5 text-center transition-colors"
        :class="activeTab === 'fields'
          ? 'text-blue-600 border-b-2 border-blue-600'
          : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'fields'"
      >
        Fields
      </button>
    </div>

    <div
      v-if="activeTab === 'pages'"
      class="flex-1 overflow-y-auto p-2 space-y-0.5"
    >
      <MoleculesPageListItem
        v-for="(page, index) in pages"
        :key="page.id"
        :page-id="page.id"
        :title="page.title ?? ''"
        :index="index"
        :active="page.id === selectedPageId"
        @select="$emit('select-page', $event)"
      />
    </div>

    <div
      v-else
      class="flex-1 overflow-y-auto flex flex-col"
    >
      <div class="p-2 border-b border-gray-100">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search fields..."
          class="w-full text-xs rounded-md border border-gray-200 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
      </div>
      <div class="flex-1 overflow-y-auto p-2">
        <div
          v-for="(items, group) in placeholderGroups"
          :key="group"
          class="mb-3"
        >
          <div class="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-2 mb-1">
            {{ group }}
          </div>
          <MoleculesPlaceholderPickerItem
            v-for="p in items"
            :key="p.key"
            :expr="p.key"
            :label="p.label"
            :value-type="p.valueType"
            :is-collection="p.isCollection"
            @insert="$emit('insert-placeholder', $event)"
          />
        </div>
      </div>
    </div>
  </aside>
</template>
