// 过滤器类型定义
import type { Severity } from './log'

// 文本匹配方式
export type TextMatchMode = 'contains' | 'exact' | 'regex'

// 过滤器字段类型
export type FilterField = 'timestamp' | 'device' | 'module' | 'severity' | 'type' | 'serial' | 'summary' | 'line' | 'logType'

// 基础过滤器
export interface BaseFilter {
  id: string
  field: FilterField
  enabled: boolean
}

// 文本过滤器
export interface TextFilter extends BaseFilter {
  field: 'device' | 'module' | 'type' | 'serial' | 'summary'
  value: string
  matchMode: TextMatchMode
}

// 严重程度过滤器
export interface SeverityFilter extends BaseFilter {
  field: 'severity'
  values: Severity[]
}

// 时间过滤器
export interface TimeFilter extends BaseFilter {
  field: 'timestamp'
  start: Date | null
  end: Date | null
}

// 行号过滤器
export interface LineFilter extends BaseFilter {
  field: 'line'
  min: number | null
  max: number | null
}

// 日志类型过滤器
export interface LogTypeFilter extends BaseFilter {
  field: 'logType'
  values: ('diagnostic' | 'user')[]
}

// 过滤器联合类型
export type Filter = TextFilter | SeverityFilter | TimeFilter | LineFilter | LogTypeFilter

// 曲线定义 - 一条过滤器 = 一条曲线
export interface Curve {
  id: string
  name: string
  color: string
  filters: Filter[]
  visible: boolean
}

// 聚合粒度
export type AggregationGranularity = 'second' | 'minute' | 'hour' | 'day'

export const GranularityLabels: Record<AggregationGranularity, string> = {
  second: '秒',
  minute: '分钟',
  hour: '小时',
  day: '天',
}

// 聚合结果
export interface AggregationResult {
  timestamp: Date
  count: number
  curveId: string
}

// 时间序列数据点
export interface TimeSeriesPoint {
  timestamp: Date
  value: number
}