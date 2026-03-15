import type { TimeRange } from './log'
import type { Curve, AggregationGranularity, AggregationResult } from './filter'

// 图表配置
export interface ChartConfig {
  timeRange: TimeRange
  curves: Curve[]
  granularity: AggregationGranularity
}

// 已保存的图表
export interface SavedChart {
  id: string
  name: string
  config: ChartConfig
  data: AggregationResult[]
  createdAt: Date
  updatedAt: Date
}

// 图表状态
export interface ChartState {
  id: string
  name: string
  isLoading: boolean
  error: string | null
}

// 图表缩放状态
export interface ZoomState {
  start: number // 0-1
  end: number   // 0-1
}

// 图表交互状态
export interface ChartInteraction {
  hoveredPoint: { curveId: string; timestamp: Date; value: number } | null
  selectedPoint: { curveId: string; timestamp: Date; value: number } | null
}