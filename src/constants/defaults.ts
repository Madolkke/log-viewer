// 默认配置

// 数据生成配置
export const DATA_CONFIG = {
  DEVICE_COUNT_MIN: 10,
  DEVICE_COUNT_MAX: 20,
  LOG_COUNT: 20000,
  TIME_SPAN_HOURS: 24,
}

// 聚合粒度默认值
export const DEFAULT_GRANULARITY = 'minute' as const

// 时间范围默认值 (最近1小时)
export const DEFAULT_TIME_RANGE_HOURS = 1

// 图表配置
export const CHART_CONFIG = {
  // 最大保存图表数
  MAX_SAVED_CHARTS: 50,
  // 最大曲线数
  MAX_CURVES: 10,
  // 刷新间隔 (毫秒)
  REFRESH_INTERVAL: 30000,
}

// 日志列表配置
export const LOG_LIST_CONFIG = {
  // 虚拟滚动项目高度
  ITEM_HEIGHT: 40,
  // 缓冲区大小
  BUFFER_SIZE: 20,
  // 每页加载条数
  PAGE_SIZE: 100,
}

// 标注配置
export const ANNOTATION_CONFIG = {
  // 最大标注数
  MAX_ANNOTATIONS: 100,
}

// 时间校准配置
export const CALIBRATION_CONFIG = {
  // 偏移量范围 (秒)
  MIN_OFFSET: -86400,
  MAX_OFFSET: 86400,
}