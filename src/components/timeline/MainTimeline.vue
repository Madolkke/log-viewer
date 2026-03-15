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
  <div class="h-full bg-white flex flex-col border-t border-gray-100">
    <!-- Timeline Header -->
    <div class="flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50/50">
      <div class="flex items-center gap-3">
        <span class="text-xs font-medium text-gray-500 uppercase tracking-wide">全局时间轴</span>
        <div v-if="globalTimeRange" class="flex items-center gap-1.5 text-xs text-gray-400">
          <span class="font-mono">{{ format(globalTimeRange.start, 'MM-dd HH:mm') }}</span>
          <span class="text-gray-300">→</span>
          <span class="font-mono">{{ format(globalTimeRange.end, 'MM-dd HH:mm') }}</span>
        </div>
      </div>
      <div class="flex items-center gap-0.5">
        <button
          class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-all duration-150"
          title="缩小"
          @click="zoomOut"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
        <button
          class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-all duration-150"
          title="放大"
          @click="zoomIn"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </button>
        <button
          class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-all duration-150"
          title="重置"
          @click="resetView"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Timeline Track -->
    <div ref="timelineRef" class="relative flex-1 mx-4 my-2 bg-gray-100 rounded-lg overflow-hidden cursor-crosshair">
      <!-- Time markers -->
      <div class="absolute inset-x-0 top-0 h-5 flex items-end text-[10px] text-gray-400 px-2 pointer-events-none">
        <span
          v-for="marker in timeMarkers"
          :key="marker.position"
          class="absolute font-medium tabular-nums"
          :style="{ left: `${marker.position}%`, transform: 'translateX(-50%)' }"
        >
          {{ marker.label }}
        </span>
      </div>

      <!-- Annotation markers -->
      <div class="absolute inset-x-0 top-5 bottom-0 pointer-events-none">
        <!-- Point annotations -->
        <div
          v-for="marker in annotationMarkers.filter(m => m?.type === 'point')"
          :key="marker!.id"
          class="absolute top-0 bottom-0 w-0.5 cursor-pointer group pointer-events-auto"
          :style="{ left: `${marker!.position}%`, backgroundColor: marker!.color }"
        >
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-0.5 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity z-20 shadow-lg">
            {{ marker!.title }}
          </div>
        </div>

        <!-- Range annotations -->
        <div
          v-for="marker in annotationMarkers.filter(m => m?.type === 'range')"
          :key="marker!.id"
          class="absolute top-0 bottom-0 cursor-pointer group opacity-30 hover:opacity-50 transition-opacity pointer-events-auto"
          :style="{ left: `${marker!.position}%`, width: `${marker!.width}%`, backgroundColor: marker!.color }"
        >
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-0.5 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity z-20 shadow-lg">
            {{ marker!.title }}
          </div>
        </div>
      </div>

      <!-- Selection Range -->
      <div
        class="absolute top-5 bottom-1 bg-primary-500/10 border-x-2 border-primary-500 cursor-move group"
        :style="{
          left: `${selectionStart}%`,
          width: `${selectionEnd - selectionStart}%`,
        }"
        @mousedown="handleMouseDown($event, 'move')"
      >
        <!-- Selection fill with gradient -->
        <div class="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-primary-500/15" />

        <!-- Left Handle -->
        <div
          class="absolute left-0 top-0 bottom-0 w-1.5 -ml-[3px] cursor-ew-resize group-hover:bg-primary-400/50 rounded-l transition-colors"
          @mousedown.stop="handleMouseDown($event, 'start')"
        />

        <!-- Right Handle -->
        <div
          class="absolute right-0 top-0 bottom-0 w-1.5 -mr-[3px] cursor-ew-resize group-hover:bg-primary-400/50 rounded-r transition-colors"
          @mousedown.stop="handleMouseDown($event, 'end')"
        />
      </div>

      <!-- Selection Info Badge -->
      <div
        v-if="currentSelection"
        class="absolute top-1/2 -translate-y-1/2 bg-white border border-primary-200 text-primary-700 text-[10px] px-2 py-0.5 rounded-full shadow-sm pointer-events-none font-medium tabular-nums"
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