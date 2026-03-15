import type { Severity } from '@/types/log'

// Syslog严重程度定义
export const SEVERITY_LEVELS: Severity[] = [1, 2, 3, 4, 5, 6, 7]

export const SEVERITY_INFO: Record<Severity, { label: string; color: string; bgColor: string; description: string }> = {
  1: {
    label: '紧急',
    color: '#ffffff',
    bgColor: '#dc2626',
    description: '系统不可用',
  },
  2: {
    label: '严重',
    color: '#ffffff',
    bgColor: '#ea580c',
    description: '必须立即处理',
  },
  3: {
    label: '重要',
    color: '#ffffff',
    bgColor: '#d97706',
    description: '严重错误',
  },
  4: {
    label: '警告',
    color: '#1f2937',
    bgColor: '#fbbf24',
    description: '警告信息',
  },
  5: {
    label: '通知',
    color: '#ffffff',
    bgColor: '#16a34a',
    description: '正常但重要',
  },
  6: {
    label: '信息',
    color: '#ffffff',
    bgColor: '#2563eb',
    description: '一般信息',
  },
  7: {
    label: '调试',
    color: '#ffffff',
    bgColor: '#6b7280',
    description: '调试信息',
  },
}

export function getSeverityInfo(severity: Severity) {
  return SEVERITY_INFO[severity]
}