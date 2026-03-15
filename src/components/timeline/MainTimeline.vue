<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useLogStore } from '@/stores/useLogStore'
import { useChartStore } from '@/stores/useChartStore'
import { useAnnotationStore } from '@/stores/useAnnotationStore'
import { format } from 'date-fns'

const logStore = useLogStore()
const chartStore = useChartStore()
const annotationStore = useAnnotationStore()

const timelineRef = ref<HTMLElement | null>(null)

// Selection state (percentage 0-100)
const selectionStart = ref(0)
const selectionEnd = ref(100)
const isDragging = ref(false)
const dragType = ref<'move' | 'start' | 'end' | null>(null)
const dragStartX = ref(0)
const dragStartSelection = ref({ start: 0, end: 0 })

// Global time range
const globalTimeRange = computed(() => logStore.globalTimeRange)

// Current selection time range
const currentSelection = computed(() => {
  if (!globalTimeRange.value) return null

  const { start, end } = globalTimeRange.value
  const totalMs = end.getTime() - start.getTime()

  const selectStartMs = start.getTime() + (selectionStart.value / 100) * totalMs
  const selectEndMs = start.getTime() + (selectionEnd.value / 100) * totalMs

  return {
    start: new Date(selectStartMs),
    end: new Date(selectEndMs),
  }
})

// Time markers
const timeMarkers = computed(() => {
  if (!globalTimeRange.value) return []

  const { start, end } = globalTimeRange.value
  const markers: Array<{ position: number; label: string }> = []

  for (let i = 0; i <= 24; i += 6) {
    const position = (i / 24) * 100
    const markerTime = new Date(start.getTime() + (i / 24) * (end.getTime() - start.getTime()))
    markers.push({
      position,
      label: format(markerTime, 'HH:mm'),
    })
  }

  return markers
})

// Annotation markers
const annotationMarkers = computed(() => {
  return annotationStore.annotations.map(annotation => {
    if (!globalTimeRange.value) return null

    const { start, end } = globalTimeRange.value
    const totalMs = end.getTime() - start.getTime()

    if (annotation.type === 'point') {
      const position = ((annotation.timestamp.getTime() - start.getTime()) / totalMs) * 100
      return {
        id: annotation.id,
        type: 'point',
        position,
        title: annotation.title,
        color: annotation.color,
      }
    } else {
      const startPos = ((annotation.startTimestamp.getTime() - start.getTime()) / totalMs) * 100
      const endPos = ((annotation.endTimestamp.getTime() - start.getTime()) / totalMs) * 100
      return {
        id: annotation.id,
        type: 'range',
        position: startPos,
        width: endPos - startPos,
        title: annotation.title,
        color: annotation.color,
      }
    }
  }).filter(Boolean)
})

// Drag handlers
function handleMouseDown(event: MouseEvent, type: 'move' | 'start' | 'end') {
  event.preventDefault()
  isDragging.value = true
  dragType.value = type
  dragStartX.value = event.clientX
  dragStartSelection.value = { start: selectionStart.value, end: selectionEnd.value }

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function handleMouseMove(event: MouseEvent) {
  if (!isDragging.value || !timelineRef.value) return

  const rect = timelineRef.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const percentage = (x / rect.width) * 100
  const delta = ((event.clientX - dragStartX.value) / rect.width) * 100

  const width = dragStartSelection.value.end - dragStartSelection.value.start

  if (dragType.value === 'move') {
    let newStart = dragStartSelection.value.start + delta
    let newEnd = dragStartSelection.value.end + delta

    if (newStart < 0) {
      newStart = 0
      newEnd = width
    }
    if (newEnd > 100) {
      newEnd = 100
      newStart = 100 - width
    }

    selectionStart.value = newStart
    selectionEnd.value = newEnd
  } else if (dragType.value === 'start') {
    selectionStart.value = Math.max(0, Math.min(percentage, selectionEnd.value - 1))
  } else if (dragType.value === 'end') {
    selectionEnd.value = Math.min(100, Math.max(percentage, selectionStart.value + 1))
  }
}

function handleMouseUp() {
  if (isDragging.value && currentSelection.value) {
    chartStore.setTimeRange(currentSelection.value)
  }

  isDragging.value = false
  dragType.value = null

  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// Zoom controls
function zoomIn() {
  const width = selectionEnd.value - selectionStart.value
  const newWidth = Math.max(5, width * 0.8)
  const center = (selectionStart.value + selectionEnd.value) / 2

  selectionStart.value = Math.max(0, center - newWidth / 2)
  selectionEnd.value = Math.min(100, center + newWidth / 2)

  if (currentSelection.value) {
    chartStore.setTimeRange(currentSelection.value)
  }
}

function zoomOut() {
  const width = selectionEnd.value - selectionStart.value
  const newWidth = Math.min(100, width * 1.25)
  const center = (selectionStart.value + selectionEnd.value) / 2

  selectionStart.value = Math.max(0, center - newWidth / 2)
  selectionEnd.value = Math.min(100, center + newWidth / 2)

  if (currentSelection.value) {
    chartStore.setTimeRange(currentSelection.value)
  }
}

function resetView() {
  selectionStart.value = 0
  selectionEnd.value = 100

  if (globalTimeRange.value) {
    chartStore.setTimeRange(globalTimeRange.value)
  }
}

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
})
</script>

<template>
  <div class="h-full bg-white p-4 flex flex-col">
    <!-- Timeline Header -->
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-4">
        <span class="text-sm text-gray-500">全局时间轴</span>
        <span v-if="globalTimeRange" class="text-xs text-gray-400">
          {{ format(globalTimeRange.start, 'yyyy-MM-dd HH:mm:ss') }} —
          {{ format(globalTimeRange.end, 'yyyy-MM-dd HH:mm:ss') }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <button class="p-1 hover:bg-gray-100 rounded" title="缩小" @click="zoomOut">
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
        <button class="p-1 hover:bg-gray-100 rounded" title="放大" @click="zoomIn">
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </button>
        <button class="p-1 hover:bg-gray-100 rounded" title="重置" @click="resetView">
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Timeline Track -->
    <div ref="timelineRef" class="relative flex-1 bg-gray-100 rounded-lg overflow-hidden cursor-crosshair">
      <!-- Time markers -->
      <div class="absolute inset-x-0 top-0 h-4 flex items-center text-xs text-gray-400 px-2">
        <span
          v-for="marker in timeMarkers"
          :key="marker.position"
          class="absolute"
          :style="{ left: `${marker.position}%` }"
        >
          {{ marker.label }}
        </span>
      </div>

      <!-- Annotation markers -->
      <div class="absolute inset-x-0 top-5 bottom-0">
        <!-- Point annotations -->
        <div
          v-for="marker in annotationMarkers.filter(m => m?.type === 'point')"
          :key="marker!.id"
          class="absolute top-0 bottom-0 w-0.5 cursor-pointer group"
          :style="{ left: `${marker!.position}%`, backgroundColor: marker!.color }"
        >
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity z-10">
            {{ marker!.title }}
          </div>
        </div>

        <!-- Range annotations -->
        <div
          v-for="marker in annotationMarkers.filter(m => m?.type === 'range')"
          :key="marker!.id"
          class="absolute top-0 bottom-0 cursor-pointer group opacity-30"
          :style="{ left: `${marker!.position}%`, width: `${marker!.width}%`, backgroundColor: marker!.color }"
        >
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity z-10">
            {{ marker!.title }}
          </div>
        </div>
      </div>

      <!-- Selection Range -->
      <div
        class="absolute top-5 bottom-2 bg-primary-100 border-l-2 border-r-2 border-primary-500 cursor-move"
        :style="{
          left: `${selectionStart}%`,
          width: `${selectionEnd - selectionStart}%`,
        }"
        @mousedown="handleMouseDown($event, 'move')"
      >
        <!-- Left Handle -->
        <div
          class="absolute left-0 top-0 bottom-0 w-2 -ml-1 cursor-ew-resize hover:bg-primary-300 rounded-l"
          @mousedown.stop="handleMouseDown($event, 'start')"
        />

        <!-- Right Handle -->
        <div
          class="absolute right-0 top-0 bottom-0 w-2 -mr-1 cursor-ew-resize hover:bg-primary-300 rounded-r"
          @mousedown.stop="handleMouseDown($event, 'end')"
        />
      </div>

      <!-- Selection Info -->
      <div
        v-if="currentSelection"
        class="absolute top-1/2 -translate-y-1/2 bg-primary-600 text-white text-xs px-2 py-1 rounded shadow pointer-events-none"
        :style="{
          left: `${(selectionStart + selectionEnd) / 2}%`,
          transform: 'translate(-50%, -50%)',
        }"
      >
        {{ format(currentSelection.start, 'HH:mm') }} - {{ format(currentSelection.end, 'HH:mm') }}
      </div>
    </div>
  </div>
</template>