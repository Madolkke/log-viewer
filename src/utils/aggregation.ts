import type { Log } from '@/types/log'
import type { AggregationGranularity, Filter, TimeSeriesPoint } from '@/types/filter'
import { startOfSecond, startOfMinute, startOfHour, startOfDay, addSeconds, addMinutes, addHours, addDays } from 'date-fns'

// 根据粒度获取时间桶
function getTimeBucket(date: Date, granularity: AggregationGranularity): Date {
  switch (granularity) {
    case 'second':
      return startOfSecond(date)
    case 'minute':
      return startOfMinute(date)
    case 'hour':
      return startOfHour(date)
    case 'day':
      return startOfDay(date)
    default:
      return startOfMinute(date)
  }
}

// 根据粒度添加时间
function addTimeByGranularity(date: Date, granularity: AggregationGranularity): Date {
  switch (granularity) {
    case 'second':
      return addSeconds(date, 1)
    case 'minute':
      return addMinutes(date, 1)
    case 'hour':
      return addHours(date, 1)
    case 'day':
      return addDays(date, 1)
    default:
      return addMinutes(date, 1)
  }
}

// 检查日志是否匹配过滤器
export function matchesFilter(log: Log, filter: Filter): boolean {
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

// 检查日志是否匹配所有过滤器 (AND关系)
export function matchesAllFilters(log: Log, filters: Filter[]): boolean {
  return filters.every(filter => matchesFilter(log, filter))
}

// 聚合日志数据
export function aggregateLogs(
  logs: Log[],
  filters: Filter[],
  granularity: AggregationGranularity,
  start: Date,
  end: Date
): TimeSeriesPoint[] {
  // 过滤日志
  const filteredLogs = logs.filter(log => matchesAllFilters(log, filters))

  // 创建时间桶计数
  const bucketCounts = new Map<string, number>()

  // 初始化所有时间桶
  let current = getTimeBucket(start, granularity)
  while (current <= end) {
    bucketCounts.set(current.toISOString(), 0)
    current = addTimeByGranularity(current, granularity)
  }

  // 统计每个桶的日志数量
  filteredLogs.forEach(log => {
    const bucket = getTimeBucket(log.timestamp, granularity).toISOString()
    const count = bucketCounts.get(bucket) ?? 0
    bucketCounts.set(bucket, count + 1)
  })

  // 转换为时间序列数组
  const result: TimeSeriesPoint[] = []
  bucketCounts.forEach((count, timestamp) => {
    result.push({
      timestamp: new Date(timestamp),
      value: count,
    })
  })

  // 按时间排序
  result.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

  return result
}

// 获取粒度对应的时间格式
export function getGranularityFormat(granularity: AggregationGranularity): string {
  switch (granularity) {
    case 'second':
      return 'HH:mm:ss'
    case 'minute':
      return 'HH:mm'
    case 'hour':
      return 'MM-dd HH:00'
    case 'day':
      return 'MM-dd'
    default:
      return 'HH:mm'
  }
}

// 估算时间范围内的桶数量
export function estimateBucketCount(start: Date, end: Date, granularity: AggregationGranularity): number {
  const diffMs = end.getTime() - start.getTime()
  const diffSeconds = diffMs / 1000

  switch (granularity) {
    case 'second':
      return Math.ceil(diffSeconds)
    case 'minute':
      return Math.ceil(diffSeconds / 60)
    case 'hour':
      return Math.ceil(diffSeconds / 3600)
    case 'day':
      return Math.ceil(diffSeconds / 86400)
    default:
      return Math.ceil(diffSeconds / 60)
  }
}