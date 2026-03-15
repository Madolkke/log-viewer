import { format, parseISO, isValid } from 'date-fns'
import { zhCN } from 'date-fns/locale'

// 格式化日期时间
export function formatDateTime(date: Date | string, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return format(d, formatStr, { locale: zhCN })
}

// 格式化日期
export function formatDate(date: Date | string): string {
  return formatDateTime(date, 'yyyy-MM-dd')
}

// 格式化时间
export function formatTime(date: Date | string): string {
  return formatDateTime(date, 'HH:mm:ss')
}

// 格式化短时间 (无秒)
export function formatShortTime(date: Date | string): string {
  return formatDateTime(date, 'HH:mm')
}

// 格式化完整日期时间
export function formatFullDateTime(date: Date | string): string {
  return formatDateTime(date, 'yyyy年MM月dd日 HH:mm:ss')
}

// 格式化相对时间
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  if (minutes > 0) return `${minutes}分钟前`
  return `${seconds}秒前`
}

// 解析日期时间字符串
export function parseDateTime(dateStr: string): Date | null {
  try {
    const d = parseISO(dateStr)
    return isValid(d) ? d : null
  } catch {
    return null
  }
}

// 获取时间范围的开始和结束
export function getTimeRangeStart(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getTimeRangeEnd(date: Date): Date {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

// 时间戳转Date
export function timestampToDate(timestamp: number): Date {
  return new Date(timestamp * 1000)
}

// Date转时间戳
export function dateToTimestamp(date: Date): number {
  return Math.floor(date.getTime() / 1000)
}

// 格式化持续时间
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60

  if (h > 0) {
    return `${h}小时${m}分钟`
  }
  if (m > 0) {
    return `${m}分钟${s}秒`
  }
  return `${s}秒`
}