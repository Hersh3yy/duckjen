<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'xs' | 'sm' | 'md'
  disabled?: boolean
  active?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'secondary',
  size: 'md',
  disabled: false,
  active: false,
})
</script>

<template>
  <button
    :disabled="disabled"
    class="inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed"
    :class="[
      {
        'bg-blue-600 text-white hover:bg-blue-700 shadow-sm': variant === 'primary',
        'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm': variant === 'secondary' && !active,
        'bg-blue-50 text-blue-700 border border-blue-300 shadow-sm': variant === 'secondary' && active,
        'text-gray-600 hover:text-gray-900 hover:bg-gray-100': variant === 'ghost' && !active,
        'text-blue-600 bg-blue-50 hover:bg-blue-100': variant === 'ghost' && active,
        'bg-red-600 text-white hover:bg-red-700 shadow-sm': variant === 'danger',
      },
      {
        'text-xs px-2 py-1': size === 'xs',
        'text-sm px-2.5 py-1.5': size === 'sm',
        'text-sm px-3 py-2': size === 'md',
      },
    ]"
  >
    <slot />
  </button>
</template>
