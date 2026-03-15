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
  <div class="h-full flex flex-col bg-gray-50/50">
    <!-- Filter Panel -->
    <FilterPanel v-if="showFilterPanel" />

    <!-- Toolbar -->
    <div class="flex-shrink-0 px-4 py-2.5 border-b border-gray-100 bg-white flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-150"
          :class="showFilterPanel ? 'bg-primary-50 text-primary-600' : ''"
          title="切换过滤器面板"
          @click="showFilterPanel = !showFilterPanel"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </button>
        <div class="h-4 w-px bg-gray-200" />
        <span class="text-sm text-gray-600">
          <span class="font-medium text-gray-900">{{ chartStore.currentCurves.length }}</span> 条曲线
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
        <div v-if="chartStore.currentCurves.length === 0" class="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-gray-50 to-white">
          <div class="text-center animate-fade-in">
            <div class="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gray-100 flex items-center justify-center">
              <svg class="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <p class="text-gray-500 font-medium">添加过滤器并创建曲线以显示图表</p>
            <p class="text-gray-400 text-sm mt-1">使用上方过滤器配置面板开始</p>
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