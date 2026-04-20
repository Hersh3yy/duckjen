<script setup lang="ts">
import type { RepeatContext, ConditionalContext, ConditionalBranchContext } from '~/composables/useSelection'
import type { BranchInfo } from '~/composables/useConditional'

interface SelectedToken {
  expr: string
  label: string
  valueType: string
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
}

interface Props {
  templateName: string
  pageCount: number
  selectedPageTitle: string | null
  isPreviewMode: boolean
  selectedToken: SelectedToken | null
  selectedNodeType?: string | null
  selectedNodeAttrs?: Record<string, unknown> | null
  isInRepeat?: boolean
  repeatContext?: RepeatContext | null
  isInConditional?: boolean
  conditionalContext?: ConditionalContext | null
  nearestBranchContext?: ConditionalBranchContext | null
  nearestBlockType?: string | null
  nearestBlockAttrs?: Record<string, unknown> | null
  activeMarks?: string[]
  conditionalBranches?: readonly BranchInfo[]
  conditionalActiveBranchIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  selectedNodeType: null,
  selectedNodeAttrs: null,
  isInRepeat: false,
  repeatContext: null,
  isInConditional: false,
  conditionalContext: null,
  nearestBranchContext: null,
  nearestBlockType: null,
  nearestBlockAttrs: null,
  activeMarks: () => [],
  conditionalBranches: () => [],
  conditionalActiveBranchIndex: 0,
})

const emit = defineEmits<{
  'update:branch-expr': [branchIndex: number, expr: string]
  'add-elseif': []
  'remove-branch': [branchIndex: number]
  'set-active-branch': [index: number]
  'update:repeat-attr': [key: string, value: unknown]
}>()

const hasContext = computed(() =>
  props.selectedToken
  || props.nearestBlockType
  || props.isInRepeat
  || props.isInConditional
  || (props.activeMarks && props.activeMarks.length > 0),
)

const hasBranches = computed(() => props.conditionalBranches.length > 0)

const localCollectionExpr = ref('')
const localItemAlias = ref('')
const localPreviewCount = ref(3)

watch(() => props.repeatContext, (ctx) => {
  if (ctx) {
    localCollectionExpr.value = ctx.collection
    localItemAlias.value = ctx.alias
    localPreviewCount.value = ctx.previewCount
  }
}, { immediate: true })

function commitRepeatCollection(): void {
  const trimmed = localCollectionExpr.value.trim()
  if (trimmed !== props.repeatContext?.collection) {
    emit('update:repeat-attr', 'collection_expr', trimmed)
  }
}

function commitRepeatAlias(): void {
  const trimmed = localItemAlias.value.trim()
  if (trimmed && trimmed !== props.repeatContext?.alias) {
    emit('update:repeat-attr', 'item_alias', trimmed)
  }
}

function commitRepeatPreviewCount(): void {
  const count = Math.max(1, Math.min(20, localPreviewCount.value))
  if (count !== props.repeatContext?.previewCount) {
    emit('update:repeat-attr', 'preview_count', count)
  }
}
</script>

<template>
  <aside class="w-72 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden hidden lg:flex">
    <div class="px-4 py-3 border-b border-gray-200">
      <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Inspector
      </h3>
    </div>

    <div class="flex-1 overflow-y-auto">
      <!-- Token selected -->
      <div
        v-if="selectedToken"
        class="p-4 space-y-4"
      >
        <div class="p-3 rounded-lg bg-blue-50 border border-blue-200">
          <div class="text-[10px] font-semibold text-blue-500 uppercase tracking-wider mb-1">
            Placeholder Token
          </div>
          <div class="text-sm font-mono font-bold text-blue-900 break-all">
            {{ selectedToken.expr }}
          </div>
        </div>

        <div v-if="selectedToken.label && selectedToken.label !== selectedToken.expr">
          <label class="block text-xs font-medium text-gray-500 mb-1">Label</label>
          <p class="text-sm text-gray-900">
            {{ selectedToken.label }}
          </p>
        </div>

        <div v-if="selectedToken.valueType">
          <label class="block text-xs font-medium text-gray-500 mb-1">Value Type</label>
          <AtomsAppBadge variant="info">
            {{ selectedToken.valueType }}
          </AtomsAppBadge>
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-2">Formatting</label>
          <div class="flex flex-wrap gap-1.5">
            <span
              class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
              :class="selectedToken.bold ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'"
            >
              <strong>B</strong>
            </span>
            <span
              class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
              :class="selectedToken.italic ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'"
            >
              <em>I</em>
            </span>
            <span
              class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
              :class="selectedToken.underline ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'"
            >
              <u>U</u>
            </span>
            <span
              class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
              :class="selectedToken.strike ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'"
            >
              <s>S</s>
            </span>
          </div>
        </div>
      </div>

      <!-- Inside a conditional block — full branch editor -->
      <div
        v-else-if="isInConditional && conditionalContext"
        class="p-4 space-y-4"
      >
        <div class="p-3 rounded-lg bg-purple-50 border border-purple-200">
          <div class="text-[10px] font-semibold text-purple-500 uppercase tracking-wider mb-1">
            Conditional Block
          </div>
          <div class="text-sm font-bold text-purple-900">
            {{ conditionalContext.branchCount }} branch{{ conditionalContext.branchCount !== 1 ? 'es' : '' }}
          </div>
        </div>

        <!-- Branch list -->
        <div v-if="hasBranches">
          <label class="block text-xs font-medium text-gray-500 mb-2">Branches</label>
          <div class="space-y-2">
            <MoleculesBranchCard
              v-for="branch in conditionalBranches"
              :key="`${branch.index}-${branch.branchType}`"
              :branch-type="branch.branchType"
              :expr="branch.expr"
              :index="branch.index"
              :is-active="branch.index === conditionalActiveBranchIndex"
              :can-delete="branch.branchType === 'elseif' && conditionalBranches.length > 2"
              @update:expr="(val: string) => emit('update:branch-expr', branch.index, val)"
              @delete="emit('remove-branch', branch.index)"
              @activate="emit('set-active-branch', branch.index)"
            />
          </div>
        </div>

        <!-- Fallback: show basic info when branch positions haven't been computed yet -->
        <template v-else>
          <div v-if="nearestBranchContext">
            <label class="block text-xs font-medium text-gray-500 mb-1">Current Branch</label>
            <AtomsAppBadge :variant="nearestBranchContext.branchType === 'else' ? 'warning' : 'info'">
              {{ nearestBranchContext.branchType.toUpperCase() }}
            </AtomsAppBadge>
          </div>

          <div v-if="nearestBranchContext?.expr">
            <label class="block text-xs font-medium text-gray-500 mb-1">Expression</label>
            <code class="block text-xs bg-gray-50 border border-gray-200 rounded p-2 font-mono text-gray-700 break-all">
              {{ nearestBranchContext.expr }}
            </code>
          </div>
        </template>

        <div class="pt-2">
          <AtomsAppButton
            variant="secondary"
            size="xs"
            @click="emit('add-elseif')"
          >
            + Add ELSE IF
          </AtomsAppButton>
        </div>
      </div>

      <!-- Inside a repeat block — editable fields -->
      <div
        v-else-if="isInRepeat && repeatContext"
        class="p-4 space-y-4"
      >
        <div class="p-3 rounded-lg bg-green-50 border border-green-200">
          <div class="text-[10px] font-semibold text-green-600 uppercase tracking-wider mb-1">
            Repeat Block
          </div>
          <div class="text-sm font-mono font-bold text-green-900 break-all">
            {{ repeatContext.collection || '(not set)' }}
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Collection Expression</label>
          <input
            v-model="localCollectionExpr"
            type="text"
            class="w-full text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-400 focus:border-green-400 transition-shadow"
            placeholder="e.g. borrowers"
            @blur="commitRepeatCollection"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Item Alias</label>
          <input
            v-model="localItemAlias"
            type="text"
            class="w-full text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-400 focus:border-green-400 transition-shadow"
            placeholder="e.g. borrower"
            @blur="commitRepeatAlias"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Preview Count</label>
          <input
            v-model.number="localPreviewCount"
            type="number"
            min="1"
            max="20"
            class="w-20 text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-400 focus:border-green-400 transition-shadow"
            @blur="commitRepeatPreviewCount"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Render Mode</label>
          <AtomsAppBadge variant="info">
            {{ repeatContext.renderMode }}
          </AtomsAppBadge>
        </div>

        <div v-if="repeatContext.pluckField">
          <label class="block text-xs font-medium text-gray-500 mb-1">Pluck Field</label>
          <code class="text-sm bg-gray-50 border border-gray-200 rounded px-2 py-1 font-mono text-gray-700">
            {{ repeatContext.pluckField }}
          </code>
        </div>

        <div class="pt-3 border-t border-gray-200">
          <label class="block text-xs font-medium text-gray-500 mb-1">Scoped Placeholders</label>
          <p class="text-xs text-gray-400">
            Use <code class="font-mono">{{ repeatContext.alias }}.*</code> for item fields
          </p>
        </div>
      </div>

      <!-- Active marks but no special node -->
      <div
        v-else-if="activeMarks && activeMarks.length > 0"
        class="p-4 space-y-4"
      >
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-2">Active Formatting</label>
          <div class="flex flex-wrap gap-1.5">
            <AtomsAppBadge
              v-for="mark in activeMarks"
              :key="mark"
              variant="info"
            >
              {{ mark }}
            </AtomsAppBadge>
          </div>
        </div>
      </div>

      <!-- Default: template info -->
      <div
        v-else
        class="p-4 space-y-4"
      >
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Template</label>
          <p class="text-sm text-gray-900 font-medium">
            {{ templateName }}
          </p>
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Pages</label>
          <p class="text-sm text-gray-900">
            {{ pageCount }}
          </p>
        </div>

        <div v-if="selectedPageTitle">
          <label class="block text-xs font-medium text-gray-500 mb-1">Selected Page</label>
          <p class="text-sm text-gray-900">
            {{ selectedPageTitle }}
          </p>
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Mode</label>
          <AtomsAppBadge :variant="isPreviewMode ? 'info' : 'warning'">
            {{ isPreviewMode ? 'Preview' : 'Edit' }}
          </AtomsAppBadge>
        </div>

        <div class="mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200">
          <p class="text-xs text-gray-500">
            Click a placeholder token to inspect it, or place your cursor inside a conditional or repeat block.
          </p>
        </div>
      </div>
    </div>
  </aside>
</template>
