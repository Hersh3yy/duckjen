import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', () => {
  const sidebarOpen = ref(true)
  const inspectorOpen = ref(true)
  const zoom = ref(1)
  const zoomMode = ref<'manual' | 'fit'>('manual')
  const activeTab = ref<'pages' | 'fields'>('pages')
  const isMobile = ref(false)

  function toggleSidebar(): void {
    sidebarOpen.value = !sidebarOpen.value
  }

  function toggleInspector(): void {
    inspectorOpen.value = !inspectorOpen.value
  }

  function setZoom(value: number): void {
    zoom.value = Math.max(0.25, Math.min(2, value))
    zoomMode.value = 'manual'
  }

  function zoomIn(): void {
    setZoom(zoom.value + 0.1)
  }

  function zoomOut(): void {
    setZoom(zoom.value - 0.1)
  }

  function fitToWidth(): void {
    zoomMode.value = 'fit'
  }

  function detectMobile(): void {
    if (typeof window !== 'undefined') {
      isMobile.value = window.innerWidth < 768
    }
  }

  return {
    sidebarOpen,
    inspectorOpen,
    zoom,
    zoomMode,
    activeTab,
    isMobile,
    toggleSidebar,
    toggleInspector,
    setZoom,
    zoomIn,
    zoomOut,
    fitToWidth,
    detectMobile,
  }
})
