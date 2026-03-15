import type { Log, TimeRange } from '@/types/log'
import type { Filter, AggregationGranularity, TimeSeriesPoint } from '@/types/filter'
import { generateLogs } from '@/mock/dataGenerator'
import { aggregateLogs } from '@/utils/aggregation'

// In-memory log storage
let logs: Log[] = []
let devices: string[] = []
let modules: string[] = []
let types: string[] = []
let globalTimeRange: TimeRange | null = null

// Initialize mock data
export function initializeMockData(): void {
  const result = generateLogs()
  logs = result.logs
  devices = result.devices
  modules = result.modules
  types = result.types
  globalTimeRange = result.timeRange
}

// Log API
export const logApi = {
  // Get all logs with optional filtering
  getLogs(filters?: Filter[]): Log[] {
    if (!filters || filters.length === 0) {
      return [...logs]
    }
    return logs.filter(log =>
      filters!.every(filter => matchesFilter(log, filter))
    )
  },

  // Get logs by time range
  getLogsByTimeRange(start: Date, end: Date): Log[] {
    return logs.filter(log =>
      log.timestamp >= start && log.timestamp <= end
    )
  },

  // Get aggregation data
  getAggregation(
    filters: Filter[],
    granularity: AggregationGranularity,
    start: Date,
    end: Date
  ): TimeSeriesPoint[] {
    return aggregateLogs(logs, filters, granularity, start, end)
  },

  // Get all devices
  getDevices(): string[] {
    return [...devices]
  },

  // Get all modules
  getModules(): string[] {
    return [...modules]
  },

  // Get all log types
  getTypes(): string[] {
    return [...types]
  },

  // Get global time range
  getGlobalTimeRange(): TimeRange | null {
    return globalTimeRange ? { ...globalTimeRange } : null
  },

  // Get log by ID
  getLogById(id: string): Log | undefined {
    return logs.find(log => log.id === id)
  },

  // Get logs near a timestamp
  getLogsNearTimestamp(timestamp: Date, windowSeconds: number = 60): Log[] {
    const start = new Date(timestamp.getTime() - windowSeconds * 1000)
    const end = new Date(timestamp.getTime() + windowSeconds * 1000)
    return this.getLogsByTimeRange(start, end)
  },
}

// Filter matching function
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