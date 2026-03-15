<script setup lang="ts">
import { ref } from 'vue'
import { useChartStore } from '@/stores/useChartStore'
import TimeSeriesChart from './TimeSeriesChart.vue'
import ChartLegend from './ChartLegend.vue'
import { FilterPanel } from '@/components/filter'
import { AppButton } from '@/components/common'

const chartStore = useChartStore()

const showFilterPanel = ref(true)

async function handleQuery() {
  await chartStore.executeQuery()
}

function handlePointClick(data: { curveId: string; timestamp: Date }) {
  console.log('Point clicked:', data)
}
</script>

<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- Filter Panel -->
    <FilterPanel v-if="showFilterPanel" />

    <!-- Toolbar -->
    <div class="flex-shrink-0 px-4 py-2 border-b border-gray-200 bg-white flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
          @click="showFilterPanel = !showFilterPanel"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </button>
        <span class="text-sm text-gray-500">
          {{ chartStore.currentCurves.length }} 条曲线
        </span>
      </div>
      <div class="flex items-center gap-2">
        <AppButton
          v-if="chartStore.currentCurves.length > 0"
          :loading="chartStore.isLoading"
          @click="handleQuery"
        >
          查询
        </AppButton>
      </div>
    </div>

    <!-- Chart Area -->
    <div class="flex-1 min-h-0 flex overflow-hidden">
      <!-- Main Chart -->
      <div class="flex-1 min-h-0 relative bg-white">
        <div v-if="chartStore.currentCurves.length === 0" class="absolute inset-0 flex items-center justify-center bg-gray-50">
          <div class="text-center">
            <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p class="text-gray-500">添加过滤器并创建曲线以显示图表</p>
          </div>
        </div>
        <TimeSeriesChart
          v-else
          :curves="chartStore.visibleCurves"
          :data="chartStore.queryResults"
          :annotations="[]"
          @point-click="handlePointClick"
        />
      </div>

      <!-- Legend Sidebar -->
      <ChartLegend
        v-if="chartStore.currentCurves.length > 0"
        :curves="chartStore.currentCurves"
        @toggle="chartStore.toggleCurveVisibility"
        @remove="chartStore.removeCurve"
      />
    </div>
  </div>
</template>