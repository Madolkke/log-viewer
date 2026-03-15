import type { Log, Severity, LogType } from '@/types/log'
import { generateId } from '@/utils/helpers'

// Configuration
const CONFIG = {
  DEVICE_COUNT_MIN: 10,
  DEVICE_COUNT_MAX: 20,
  LOG_COUNT: 20000,
  TIME_SPAN_HOURS: 24,
}

// Predefined module names
const MODULE_NAMES = [
  'auth-service',
  'user-service',
  'payment-service',
  'order-service',
  'notification-service',
  'cache-service',
  'database-service',
  'api-gateway',
  'scheduler-service',
  'storage-service',
  'logging-service',
  'monitoring-service',
  'search-service',
  'email-service',
  'sms-service',
  'config-service',
  'discovery-service',
  'load-balancer',
  'security-service',
  'analytics-service',
]

// Predefined log types
const LOG_TYPES = [
  'request',
  'response',
  'error',
  'warning',
  'info',
  'debug',
  'trace',
  'audit',
  'security',
  'performance',
  'connection',
  'timeout',
  'retry',
  'cache-hit',
  'cache-miss',
]

// Severity distribution (weights)
const SEVERITY_WEIGHTS: Array<{ severity: Severity; weight: number }> = [
  { severity: 1, weight: 0.005 }, // Emergency: 0.5%
  { severity: 2, weight: 0.015 }, // Alert: 1.5%
  { severity: 3, weight: 0.03 },  // Critical: 3%
  { severity: 4, weight: 0.10 },  // Warning: 10%
  { severity: 5, weight: 0.15 },  // Notice: 15%
  { severity: 6, weight: 0.40 },  // Informational: 40%
  { severity: 7, weight: 0.30 },  // Debug: 30%
]

// Sample summaries for different severity levels
const SUMMARY_TEMPLATES: Record<Severity, string[]> = {
  1: [
    '系统崩溃，服务不可用',
    '数据库连接完全失败',
    '内存溢出导致系统终止',
    '关键服务完全停止响应',
  ],
  2: [
    '检测到严重安全漏洞，需要立即修复',
    '数据库响应超时，需要立即处理',
    '磁盘空间即将耗尽',
    'SSL证书即将过期',
  ],
  3: [
    '服务响应时间超过阈值',
    '数据库查询执行失败',
    '第三方API调用失败',
    '消息队列积压严重',
  ],
  4: [
    '连接池接近上限',
    '缓存命中率低于预期',
    '请求重试次数增加',
    '慢查询检测到',
  ],
  5: [
    '配置文件已更新',
    '定时任务执行完成',
    '服务健康检查通过',
    '数据库备份完成',
  ],
  6: [
    '用户登录成功',
    '请求处理完成',
    'API调用正常',
    '服务状态检查正常',
  ],
  7: [
    '调试信息：请求参数解析完成',
    '调试信息：变量状态检查',
    '调试信息：函数执行跟踪',
    '调试信息：性能指标采集',
  ],
}

// Generate random device ID
function generateDeviceId(index: number): string {
  return `device-${String(index).padStart(3, '0')}`
}

// Generate random severity based on weights
function generateSeverity(): Severity {
  const random = Math.random()
  let cumulative = 0

  for (const { severity, weight } of SEVERITY_WEIGHTS) {
    cumulative += weight
    if (random < cumulative) {
      return severity
    }
  }

  return 6 // Default to Informational
}

// Generate random timestamp within the time span
function generateTimestamp(baseTime: Date, index: number, total: number): Date {
  // Create some traffic patterns (more logs during business hours)
  const hourProgress = (index / total) * 24
  let hourBias = 0

  // Simulate traffic peaks at 9-11 AM and 2-5 PM
  if (hourProgress >= 9 && hourProgress < 11) {
    hourBias = Math.random() * 0.3 // 30% more logs
  } else if (hourProgress >= 14 && hourProgress < 17) {
    hourBias = Math.random() * 0.25 // 25% more logs
  } else if (hourProgress >= 0 && hourProgress < 6) {
    hourBias = -Math.random() * 0.5 // 50% fewer logs at night
  }

  const baseMs = baseTime.getTime()
  const spanMs = CONFIG.TIME_SPAN_HOURS * 3600 * 1000
  const randomOffset = Math.random() * spanMs * (1 + hourBias)

  return new Date(baseMs + randomOffset)
}

// Generate random summary based on severity
function generateSummary(severity: Severity): string {
  const templates = SUMMARY_TEMPLATES[severity]
  return templates[Math.floor(Math.random() * templates.length)]
}

// Generate random log type
function generateLogType(): LogType {
  return Math.random() > 0.3 ? 'diagnostic' : 'user'
}

// Generate random line number
function generateLineNumber(): number {
  return Math.floor(Math.random() * 1000) + 1
}

// Generate serial number
function generateSerial(index: number): string {
  return `LOG-${String(index).padStart(6, '0')}`
}

// Main data generator function
export function generateLogs(): {
  logs: Log[]
  devices: string[]
  modules: string[]
  types: string[]
  timeRange: { start: Date; end: Date }
} {
  // Determine number of devices
  const deviceCount = CONFIG.DEVICE_COUNT_MIN +
    Math.floor(Math.random() * (CONFIG.DEVICE_COUNT_MAX - CONFIG.DEVICE_COUNT_MIN + 1))

  // Generate device IDs
  const devices: string[] = []
  for (let i = 0; i < deviceCount; i++) {
    devices.push(generateDeviceId(i + 1))
  }

  // Generate module names (use all predefined)
  const modules = [...MODULE_NAMES]

  // Generate log types
  const types = [...LOG_TYPES]

  // Base time (start of today)
  const now = new Date()
  const baseTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)

  // Generate logs
  const logs: Log[] = []
  for (let i = 0; i < CONFIG.LOG_COUNT; i++) {
    const severity = generateSeverity()
    const timestamp = generateTimestamp(baseTime, i, CONFIG.LOG_COUNT)

    const log: Log = {
      id: generateId(),
      timestamp,
      device: devices[Math.floor(Math.random() * devices.length)],
      module: modules[Math.floor(Math.random() * modules.length)],
      severity,
      type: types[Math.floor(Math.random() * types.length)],
      serial: generateSerial(i + 1),
      summary: generateSummary(severity),
      line: generateLineNumber(),
      logType: generateLogType(),
    }

    logs.push(log)
  }

  // Sort logs by timestamp
  logs.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

  // Re-assign serial numbers after sorting
  logs.forEach((log, index) => {
    log.serial = generateSerial(index + 1)
  })

  // Calculate time range
  const timeRange = {
    start: logs[0].timestamp,
    end: logs[logs.length - 1].timestamp,
  }

  console.log(`Generated ${logs.length} logs`)
  console.log(`Devices: ${devices.length}`)
  console.log(`Time range: ${timeRange.start.toISOString()} - ${timeRange.end.toISOString()}`)

  return {
    logs,
    devices,
    modules,
    types,
    timeRange,
  }
}

// Export for testing
export { CONFIG }