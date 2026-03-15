<script setup lang="ts">
import { onMounted, provide } from 'vue'
import { useLogStore } from '@/stores/useLogStore'
import { useChartStore } from '@/stores/useChartStore'
import { useAnnotationStore } from '@/stores/useAnnotationStore'
import { useCalibrationStore } from '@/stores/useCalibrationStore'
import { useUIStore } from '@/stores/useUIStore'
import { AppLayout } from '@/components/layout'
import { ChartContainer } from '@/components/chart'
import { AnnotationEditor } from '@/components/annotation'

// Initialize stores
const logStore = useLogStore()
const chartStore = useChartStore()
const annotationStore = useAnnotationStore()
const calibrationStore = useCalibrationStore()
const uiStore = useUIStore()

onMounted(async () => {
  // Initialize mock data
  await logStore.initialize()
  await chartStore.initialize()
  await annotationStore.initialize()
  await calibrationStore.initialize()

  // Set initial time range from global range
  if (logStore.globalTimeRange) {
    chartStore.setTimeRange(logStore.globalTimeRange)
  }
})

// Provide stores to all components
provide('logStore', logStore)
provide('chartStore', chartStore)
provide('annotationStore', annotationStore)
provide('calibrationStore', calibrationStore)
provide('uiStore', uiStore)
</script>

<template>
  <div id="app" class="h-screen overflow-hidden bg-white text-gray-900">
    <AppLayout>
      <ChartContainer />
    </AppLayout>

    <!-- Global Annotation Editor Modal -->
    <AnnotationEditor
      v-model="annotationStore.isEditorOpen"
      :annotation="annotationStore.editingAnnotation"
    />
  </div>
</template>