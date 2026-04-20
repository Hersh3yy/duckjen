<script setup lang="ts">
interface Props {
  html: string
  open: boolean
}

const props = defineProps<Props>()
defineEmits<{ close: [] }>()

const iframeRef = ref<HTMLIFrameElement | null>(null)
const iframeHeight = ref(1200)

function writeToIframe(content: string) {
  if (!iframeRef.value) return
  const doc = iframeRef.value.contentDocument
  if (!doc) return
  doc.open()
  doc.write(content)
  doc.close()

  setTimeout(() => {
    if (iframeRef.value?.contentDocument?.body) {
      iframeHeight.value = Math.max(1200, iframeRef.value.contentDocument.body.scrollHeight + 60)
    }
  }, 200)
}

watch(() => props.html, (html) => {
  if (html && props.open) nextTick(() => writeToIframe(html))
})

watch(() => props.open, (isOpen) => {
  if (isOpen && props.html) nextTick(() => writeToIframe(props.html))
})
</script>

<template>
  <Teleport to="body">
    <Transition name="preview-modal">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex flex-col"
      >
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="$emit('close')"
        />

        <div class="relative z-10 flex items-center justify-between h-12 px-4 bg-gray-900/90 border-b border-gray-700 shrink-0">
          <div class="flex items-center gap-2">
            <AtomsAppBadge variant="info">
              Preview
            </AtomsAppBadge>
            <span class="text-sm text-gray-300">Dummy data applied</span>
          </div>
          <button
            class="flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition-colors px-3 py-1.5 rounded hover:bg-white/10"
            @click="$emit('close')"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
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
            Close
          </button>
        </div>

        <div class="relative z-10 flex-1 overflow-auto bg-gray-700 p-6 lg:p-10">
          <div class="max-w-[900px] mx-auto">
            <iframe
              ref="iframeRef"
              class="w-full bg-white rounded shadow-2xl"
              :style="{ height: `${iframeHeight}px`, width: '210mm', maxWidth: '100%' }"
              sandbox="allow-same-origin"
              title="Document Preview"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.preview-modal-enter-active,
.preview-modal-leave-active {
  transition: opacity 200ms ease;
}
.preview-modal-enter-from,
.preview-modal-leave-to {
  opacity: 0;
}
</style>
