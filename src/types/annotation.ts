// 标注类型定义

// 标注颜色分类
export type AnnotationColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray'

export const AnnotationColorLabels: Record<AnnotationColor, string> = {
  red: '红色',
  orange: '橙色',
  yellow: '黄色',
  green: '绿色',
  blue: '蓝色',
  purple: '紫色',
  gray: '灰色',
}

export const AnnotationColorValues: Record<AnnotationColor, string> = {
  red: '#ef4444',
  orange: '#f97316',
  yellow: '#eab308',
  green: '#22c55e',
  blue: '#3b82f6',
  purple: '#a855f7',
  gray: '#6b7280',
}

// 时间点标注
export interface PointAnnotation {
  id: string
  type: 'point'
  timestamp: Date
  title: string
  description: string
  color: AnnotationColor
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

// 时间段标注
export interface RangeAnnotation {
  id: string
  type: 'range'
  startTimestamp: Date
  endTimestamp: Date
  title: string
  description: string
  color: AnnotationColor
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

// 标注联合类型
export type Annotation = PointAnnotation | RangeAnnotation

// 标注编辑表单
export interface AnnotationForm {
  type: 'point' | 'range'
  timestamp?: Date
  startTimestamp?: Date
  endTimestamp?: Date
  title: string
  description: string
  color: AnnotationColor
}