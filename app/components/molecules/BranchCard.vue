<script setup lang="ts">
interface Props {
  branchType: 'if' | 'elseif' | 'else'
  expr: string
  index: number
  canDelete: boolean
  isActive: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:expr': [value: string]
  'delete': []
  'activate': []
}>()

const badgeLabel = computed((): string => {
  if (props.branchType === 'else') return 'ELSE'
  if (props.branchType === 'elseif') return 'ELSE IF'
  return 'IF'
})

const badgeVariant = computed((): 'info' | 'warning' | 'neutral' => {
  if (props.branchType === 'if') return 'info'
  if (props.branchType === 'elseif') return 'warning'
  return 'neutral'
})

const isExprDisabled = computed(() => props.branchType === 'else')

const localExpr = ref(props.expr)

watch(() => props.expr, (val) => {
  localExpr.value = val
})

function commitExpr(): void {
  const trimmed = localExpr.value.trim()
  if (trimmed !== props.expr) {
    emit('update:expr', trimmed)
  }
}
</script>

<template>
  <div
    class="group flex items-start gap-2 p-2.5 rounded-lg border transition-colors"
    :class="isActive
      ? 'border-purple-300 bg-purple-50/50'
      : 'border-gray-200 bg-white hover:border-gray-300'"
  >
    <button
      class="shrink-0 mt-0.5 cursor-pointer"
      :title="isActive ? 'Active preview branch' : 'Click to preview this branch'"
      @click="emit('activate')"
    >
      <AtomsAppBadge :variant="badgeVariant">
        <span class="flex items-center gap-1">
          <span
            class="inline-block w-1.5 h-1.5 rounded-full"
            :class="isActive ? 'bg-purple-500' : 'bg-gray-300'"
          />
          {{ badgeLabel }}
        </span>
      </AtomsAppBadge>
    </button>

    <div class="flex-1 min-w-0">
      <input
        v-if="!isExprDisabled"
        v-model="localExpr"
        type="text"
        class="w-full text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-400 focus:border-purple-400 transition-shadow"
        placeholder="e.g. property.status == 'active'"
        @blur="commitExpr"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
      />
      <span
        v-else
        class="block text-xs text-gray-400 italic py-1.5"
      >Default branch (no expression)</span>
    </div>

    <button
      v-if="canDelete"
      class="shrink-0 p-1 text-gray-300 opacity-0 group-hover:opacity-100 hover:text-red-500 rounded transition-all"
      title="Remove branch"
      @click="emit('delete')"
    >
      <svg
        class="w-3.5 h-3.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  </div>
</template>
