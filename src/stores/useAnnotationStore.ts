import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Annotation, PointAnnotation, RangeAnnotation, AnnotationColor } from '@/types/annotation'
import { annotationApi, initializeAnnotationStore } from '@/api/annotationApi'

export const useAnnotationStore = defineStore('annotations', () => {
  // State
  const annotations = ref<Annotation[]>([])
  const editingAnnotation = ref<Annotation | null>(null)
  const selectedId = ref<string | null>(null)
  const isEditorOpen = ref(false)

  // Computed
  const selectedAnnotation = computed(() =>
    annotations.value.find(a => a.id === selectedId.value)
  )

  const pointAnnotations = computed(() =>
    annotations.value.filter(a => a.type === 'point') as PointAnnotation[]
  )

  const rangeAnnotations = computed(() =>
    annotations.value.filter(a => a.type === 'range') as RangeAnnotation[]
  )

  // Actions
  async function initialize() {
    initializeAnnotationStore()
    annotations.value = annotationApi.getAnnotations()
  }

  function getAnnotationsByTimeRange(start: Date, end: Date): Annotation[] {
    return annotationApi.getAnnotationsByTimeRange(start, end)
  }

  function createPointAnnotation(
    timestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor
  ): PointAnnotation {
    const annotation = annotationApi.createPointAnnotation(
      timestamp,
      title,
      description,
      color
    )
    annotations.value = annotationApi.getAnnotations()
    return annotation
  }

  function createRangeAnnotation(
    startTimestamp: Date,
    endTimestamp: Date,
    title: string,
    description: string,
    color: AnnotationColor
  ): RangeAnnotation {
    const annotation = annotationApi.createRangeAnnotation(
      startTimestamp,
      endTimestamp,
      title,
      description,
      color
    )
    annotations.value = annotationApi.getAnnotations()
    return annotation
  }

  function updateAnnotation(id: string, updates: Partial<Annotation>): Annotation | undefined {
    const annotation = annotationApi.updateAnnotation(id, updates)
    if (annotation) {
      annotations.value = annotationApi.getAnnotations()
    }
    return annotation
  }

  function deleteAnnotation(id: string): boolean {
    const result = annotationApi.deleteAnnotation(id)
    if (result) {
      annotations.value = annotationApi.getAnnotations()
      if (selectedId.value === id) {
        selectedId.value = null
      }
    }
    return result
  }

  function selectAnnotation(id: string | null) {
    selectedId.value = id
  }

  function openEditor(annotation?: Annotation) {
    editingAnnotation.value = annotation || null
    isEditorOpen.value = true
  }

  function closeEditor() {
    editingAnnotation.value = null
    isEditorOpen.value = false
  }

  return {
    // State
    annotations,
    editingAnnotation,
    selectedId,
    isEditorOpen,

    // Computed
    selectedAnnotation,
    pointAnnotations,
    rangeAnnotations,

    // Actions
    initialize,
    getAnnotationsByTimeRange,
    createPointAnnotation,
    createRangeAnnotation,
    updateAnnotation,
    deleteAnnotation,
    selectAnnotation,
    openEditor,
    closeEditor,
  }
})