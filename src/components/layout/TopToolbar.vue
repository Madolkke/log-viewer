<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useChartStore } from '@/stores/useChartStore'
import { useAnnotationStore } from '@/stores/useAnnotationStore'
import { useUIStore } from '@/stores/useUIStore'
import { format } from 'date-fns'
import { AppButton } from '@/components/common'

const chartStore = useChartStore()
const annotationStore = useAnnotationStore()
const uiStore = useUIStore()

// Time range selection
const startTime = ref<Date | null>(null)
const endTime = ref<Date | null>(null)

// Initialize time range from chart store
onMounted(() => {
  if (chartStore.timeRange) {
    startTime.value = chartStore.timeRange.start
    endTime.value = chartStore.timeRange.end
  }
})

// Display current time range
const timeRangeDisplay = computed(() => {
  if (!startTime.value || !endTime.value) {
    return '请选择时间范围'
  }
  return `${format(startTime.value, 'yyyy-MM-dd HH:mm')} — ${format(endTime.value, 'HH:mm')}`
})

// Execute query
async function handleQuery() {
  await chartStore.executeQuery()
}

// Open annotation editor
function openAnnotationEditor() {
  annotationStore.openEditor()
}
</script>

<template>
  <header class="h-14 bg-white/80 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between px-4 flex-shrink-0 shadow-sm">
    <!-- Left Section -->
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-150 active:scale-95"
        title="切换左侧边栏"
        @click="uiStore.toggleLeftSidebar"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" />
        </svg>
      </button>

      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm">
          <svg class="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h1 class="text-lg font-semibold text-gray-900">日志可视化浏览器</h1>
      </div>
    </div>

    <!-- Center Section - Time Range Display -->
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
        <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-sm text-gray-500">时间范围:</span>
        <span class="text-sm text-gray-800 font-medium">{{ timeRangeDisplay }}</span>
      </div>
    </div>

    <!-- Right Section -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-150 flex items-center gap-1.5"
        @click="openAnnotationEditor"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        添加标注
      </button>
      <AppButton
        :loading="chartStore.isLoading"
        :disabled="chartStore.currentCurves.length === 0"
        @click="handleQuery"
      >
        查询
      </AppButton>
      <button
        type="button"
        class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-150 active:scale-95"
        title="切换右侧边栏"
        @click="uiStore.toggleRightSidebar"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  </header>
</template>