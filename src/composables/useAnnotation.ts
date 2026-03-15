import { computed } from 'vue'
import { useAnnotationStore } from '@/stores/useAnnotationStore'
import type { Annotation, PointAnnotation, RangeAnnotation, AnnotationColor } from '@/types/annotation'

export function useAnnotation() {
  const annotationStore = useAnnotationStore()

  const annotations = computed(() => annotationStore.annotations)
  const selectedAnnotation = computed(() => annotationStore.selectedAnnotation)
  const pointAnnotations = computed(() => annotationStore.pointAnnotations)
  const rangeAnnotations = computed(() => annotationStore.rangeAnnotations)

  function getAnnotationsByTimeRange(start: Date, end: Date): Annotation[] {
    return annotationStore.getAnnotationsByTimeRange(start, end)
  }

  function createPointAnnotation(
    timestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor
  ): PointAnnotation {
    return annotationStore.createPointAnnotation(timestamp, title, description, color)
  }

  function createRangeAnnotation(
    startTimestamp: Date,
    endTimestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor
  ): RangeAnnotation {
    return annotationStore.createRangeAnnotation(
      startTimestamp,
      endTimestamp,
      title,
      description,
      color
    )
  }

  function updateAnnotation(id: string, updates: Partial<Annotation>): Annotation | undefined {
    return annotationStore.updateAnnotation(id, updates)
  }

  function deleteAnnotation(id: string): boolean {
    return annotationStore.deleteAnnotation(id)
  }

  function selectAnnotation(id: string | null) {
    annotationStore.selectAnnotation(id)
  }

  function openEditor(annotation?: Annotation) {
    annotationStore.openEditor(annotation)
  }

  function closeEditor() {
    annotationStore.closeEditor()
  }

  return {
    annotations,
    selectedAnnotation,
    pointAnnotations,
    rangeAnnotations,
    getAnnotationsByTimeRange,
    createPointAnnotation,
    createRangeAnnotation,
    updateAnnotation,
    deleteAnnotation,
    selectAnnotation,
    openEditor,
    closeEditor,
  }
}