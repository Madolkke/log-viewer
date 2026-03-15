import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Log, TimeRange } from '@/types/log'
import type { Filter } from '@/types/filter'
import { logApi, initializeMockData } from '@/api/logApi'
import { calibrationApi } from '@/api/calibrationApi'

export const useLogStore = defineStore('logs', () => {
  // State
  const logs = ref<Log[]>([])
  const filteredLogs = ref<Log[]>([])
  const devices = ref<string[]>([])
  const modules = ref<string[]>([])
  const types = ref<string[]>([])
  const globalTimeRange = ref<TimeRange | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const logCount = computed(() => logs.value.length)
  const filteredCount = computed(() => filteredLogs.value.length)

  // Actions
  async function initialize() {
    isLoading.value = true
    error.value = null

    try {
      initializeMockData()
      logs.value = logApi.getLogs()
      devices.value = logApi.getDevices()
      modules.value = logApi.getModules()
      types.value = logApi.getTypes()
      globalTimeRange.value = logApi.getGlobalTimeRange()
      filteredLogs.value = [...logs.value]
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to initialize logs'
      console.error('Failed to initialize logs:', e)
    } finally {
      isLoading.value = false
    }
  }

  function applyFilters(filters: Filter[]) {
    if (!filters || filters.length === 0) {
      filteredLogs.value = [...logs.value]
      return
    }

    filteredLogs.value = logs.value.filter(log => {
      return filters.every(filter => matchesFilter(log, filter))
    })
  }

  function getLogsByTimeRange(start: Date, end: Date): Log[] {
    return logs.value.filter(log =>
      log.timestamp >= start && log.timestamp <= end
    )
  }

  function getLogById(id: string): Log | undefined {
    return logs.value.find(log => log.id === id)
  }

  function getLogsNearTimestamp(timestamp: Date, windowSeconds: number = 60): Log[] {
    const start = new Date(timestamp.getTime() - windowSeconds * 1000)
    const end = new Date(timestamp.getTime() + windowSeconds * 1000)
    return getLogsByTimeRange(start, end)
  }

  function getCalibratedLog(log: Log): Log {
    const calibration = calibrationApi.getCalibrationByDeviceId(log.device)
    if (!calibration) return log

    return {
      ...log,
      timestamp: calibrationApi.applyCalibration(log.timestamp, log.device),
    }
  }

  return {
    // State
    logs,
    filteredLogs,
    devices,
    modules,
    types,
    globalTimeRange,
    isLoading,
    error,

    // Computed
    logCount,
    filteredCount,

    // Actions
    initialize,
    applyFilters,
    getLogsByTimeRange,
    getLogById,
    getLogsNearTimestamp,
    getCalibratedLog,
  }
})

// Helper function for filter matching
function matchesFilter(log: Log, filter: Filter): boolean {
  if (!filter.enabled) return true

  switch (filter.field) {
    case 'device':
    case 'module':
    case 'type':
    case 'serial':
    case 'summary': {
      const textFilter = filter as { value: string; matchMode: string }
      const fieldValue = log[filter.field]
      if (!textFilter.value) return true

      switch (textFilter.matchMode) {
        case 'exact':
          return fieldValue === textFilter.value
        case 'regex':
          try {
            return new RegExp(textFilter.value, 'i').test(fieldValue)
          } catch {
            return false
          }
        case 'contains':
        default:
          return fieldValue.toLowerCase().includes(textFilter.value.toLowerCase())
      }
    }

    case 'severity': {
      const severityFilter = filter as { values: number[] }
      return severityFilter.values.includes(log.severity)
    }

    case 'logType': {
      const logTypeFilter = filter as { values: string[] }
      return logTypeFilter.values.includes(log.logType)
    }

    case 'timestamp': {
      const timeFilter = filter as { start: Date | null; end: Date | null }
      const ts = log.timestamp.getTime()
      if (timeFilter.start && ts < timeFilter.start.getTime()) return false
      if (timeFilter.end && ts > timeFilter.end.getTime()) return false
      return true
    }

    case 'line': {
      const lineFilter = filter as { min: number | null; max: number | null }
      if (lineFilter.min !== null && log.line < lineFilter.min) return false
      if (lineFilter.max !== null && log.line > lineFilter.max) return false
      return true
    }

    default:
      return true
  }
}