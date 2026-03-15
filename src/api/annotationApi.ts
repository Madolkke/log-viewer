import type { Annotation, PointAnnotation, RangeAnnotation, AnnotationColor } from '@/types/annotation'

// In-memory annotation storage
let annotations: Annotation[] = []

// Initialize with some default annotations
export function initializeAnnotationStore(): void {
  if (annotations.length === 0) {
    const now = new Date()
    const baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    annotations = [
      {
        id: 'annotation-1',
        type: 'point',
        timestamp: new Date(baseDate.getTime() + 8 * 3600000), // 8:00 AM
        title: '系统启动',
        description: '系统正常启动，所有服务就绪',
        color: 'green',
        createdBy: 'system',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'annotation-2',
        type: 'range',
        startTimestamp: new Date(baseDate.getTime() + 10 * 3600000), // 10:00 AM
        endTimestamp: new Date(baseDate.getTime() + 12 * 3600000), // 12:00 PM
        title: '流量高峰',
        description: '上午访问高峰期，QPS达到峰值',
        color: 'blue',
        createdBy: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'annotation-3',
        type: 'point',
        timestamp: new Date(baseDate.getTime() + 14 * 3600000), // 2:00 PM
        title: '异常告警',
        description: '检测到异常请求模式，已触发告警',
        color: 'orange',
        createdBy: 'monitor',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]
  }
}

// Annotation API
export const annotationApi = {
  // Get all annotations
  getAnnotations(): Annotation[] {
    return [...annotations]
  },

  // Get annotations by time range
  getAnnotationsByTimeRange(start: Date, end: Date): Annotation[] {
    return annotations.filter(annotation => {
      if (annotation.type === 'point') {
        return annotation.timestamp >= start && annotation.timestamp <= end
      } else {
        // Range annotation overlaps with query range
        return annotation.startTimestamp <= end && annotation.endTimestamp >= start
      }
    })
  },

  // Get annotation by ID
  getAnnotationById(id: string): Annotation | undefined {
    return annotations.find(a => a.id === id)
  },

  // Create a point annotation
  createPointAnnotation(
    timestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor,
    createdBy: string = 'user'
  ): PointAnnotation {
    const annotation: PointAnnotation = {
      id: `annotation-${Date.now()}`,
      type: 'point',
      timestamp,
      title,
      description,
      color,
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    annotations.push(annotation)
    return annotation
  },

  // Create a range annotation
  createRangeAnnotation(
    startTimestamp: Date,
    endTimestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor,
    createdBy: string = 'user'
  ): RangeAnnotation {
    const annotation: RangeAnnotation = {
      id: `annotation-${Date.now()}`,
      type: 'range',
      startTimestamp,
      endTimestamp,
      title,
      description,
      color,
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    annotations.push(annotation)
    return annotation
  },

  // Update an annotation
  updateAnnotation(id: string, updates: Partial<Omit<Annotation, 'id' | 'type' | 'createdBy' | 'createdAt'>>): Annotation | undefined {
    const index = annotations.findIndex(a => a.id === id)
    if (index === -1) return undefined

    annotations[index] = {
      ...annotations[index],
      ...updates,
      updatedAt: new Date(),
    } as Annotation
    return annotations[index]
  },

  // Delete an annotation
  deleteAnnotation(id: string): boolean {
    const index = annotations.findIndex(a => a.id === id)
    if (index === -1) return false

    annotations.splice(index, 1)
    return true
  },
}