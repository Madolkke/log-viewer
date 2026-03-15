// 日志类型定义
export interface Log {
  id: string
  timestamp: Date
  device: string
  module: string
  severity: Severity
  type: string
  serial: string
  summary: string
  line: number
  logType: LogType
}

// 紧急程度 (Syslog标准)
export type Severity = 1 | 2 | 3 | 4 | 5 | 6 | 7

export enum SeverityLevel {
  Emergency = 1,
  Alert = 2,
  Critical = 3,
  Warning = 4,
  Notice = 5,
  Informational = 6,
  Debug = 7,
}

export const SeverityLabels: Record<Severity, string> = {
  1: '紧急',
  2: '严重',
  3: '重要',
  4: '警告',
  5: '通知',
  6: '信息',
  7: '调试',
}

export const SeverityColors: Record<Severity, string> = {
  1: 'severity-emergency',
  2: 'severity-alert',
  3: 'severity-critical',
  4: 'severity-warning',
  5: 'severity-notice',
  6: 'severity-info',
  7: 'severity-debug',
}

// 日志类型枚举
export type LogType = 'diagnostic' | 'user'

export const LogTypeLabels: Record<LogType, string> = {
  diagnostic: '诊断日志',
  user: '用户日志',
}

// 设备信息
export interface Device {
  id: string
  name: string
}

// 模块信息
export interface Module {
  id: string
  name: string
}

// 时间范围
export interface TimeRange {
  start: Date
  end: Date
}