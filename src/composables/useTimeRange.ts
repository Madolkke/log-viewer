import { ref, computed } from 'vue'
import { useLogStore } from '@/stores/useLogStore'

export function useTimeRange() {
  const logStore = useLogStore()

  const startTime = ref<Date | null>(null)
  const endTime = ref<Date | null>(null)

  // Initialize from global time range
  const globalTimeRange = computed(() => logStore.globalTimeRange)

  function initialize() {
    if (globalTimeRange.value) {
      startTime.value = globalTimeRange.value.start
      endTime.value = globalTimeRange.value.end
    }
  }

  // Set time range
  function setTimeRange(start: Date, end: Date) {
    startTime.value = start
    endTime.value = end
  }

  // Set relative time range (e.g., last N hours)
  function setRelativeTimeRange(hours: number) {
    const end = new Date()
    const start = new Date(end.getTime() - hours * 3600 * 1000)
    setTimeRange(start, end)
  }

  // Clear time range
  function clearTimeRange() {
    startTime.value = null
    endTime.value = null
  }

  // Check if time range is valid
  const isValidRange = computed(() => {
    if (!startTime.value || !endTime.value) return false
    return startTime.value < endTime.value
  })

  // Duration in seconds
  const durationSeconds = computed(() => {
    if (!startTime.value || !endTime.value) return 0
    return Math.floor((endTime.value.getTime() - startTime.value.getTime()) / 1000)
  })

  // Duration in hours
  const durationHours = computed(() => durationSeconds.value / 3600)

  return {
    startTime,
    endTime,
    globalTimeRange,
    isValidRange,
    durationSeconds,
    durationHours,
    initialize,
    setTimeRange,
    setRelativeTimeRange,
    clearTimeRange,
  }
}