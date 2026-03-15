import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  // Sidebar states
  const leftSidebarOpen = ref(true)
  const rightSidebarOpen = ref(true)

  // Modal states
  const activeModal = ref<string | null>(null)

  // Highlighted log IDs (from chart click)
  const highlightedLogIds = ref<Set<string>>(new Set())

  // Selected log ID
  const selectedLogId = ref<string | null>(null)

  // Time selection mode
  const timeSelectionMode = ref<'picker' | 'drag'>('picker')

  // Actions
  function toggleLeftSidebar() {
    leftSidebarOpen.value = !leftSidebarOpen.value
  }

  function toggleRightSidebar() {
    rightSidebarOpen.value = !rightSidebarOpen.value
  }

  function openModal(modalId: string) {
    activeModal.value = modalId
  }

  function closeModal() {
    activeModal.value = null
  }

  function setHighlightedLogs(logIds: string[]) {
    highlightedLogIds.value = new Set(logIds)
  }

  function clearHighlightedLogs() {
    highlightedLogIds.value.clear()
  }

  function isLogHighlighted(logId: string): boolean {
    return highlightedLogIds.value.has(logId)
  }

  function setSelectedLog(logId: string | null) {
    selectedLogId.value = logId
  }

  function setTimeSelectionMode(mode: 'picker' | 'drag') {
    timeSelectionMode.value = mode
  }

  return {
    // Sidebar states
    leftSidebarOpen,
    rightSidebarOpen,

    // Modal states
    activeModal,

    // Highlight states
    highlightedLogIds,
    selectedLogId,

    // Time selection mode
    timeSelectionMode,

    // Actions
    toggleLeftSidebar,
    toggleRightSidebar,
    openModal,
    closeModal,
    setHighlightedLogs,
    clearHighlightedLogs,
    isLogHighlighted,
    setSelectedLog,
    setTimeSelectionMode,
  }
})