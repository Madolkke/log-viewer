<script setup lang="ts">
import { ref, computed } from 'vue'
import { useChartStore } from '@/stores/useChartStore'
import ChartItem from './ChartItem.vue'
import ChartSaveDialog from './ChartSaveDialog.vue'
import { format } from 'date-fns'

const chartStore = useChartStore()

const showSaveDialog = ref(false)
const editingChartId = ref<string | null>(null)

function handleSelectChart(chartId: string) {
  chartStore.loadChart(chartId)
}

function handleDeleteChart(chartId: string) {
  if (confirm('确定要删除这个图表吗？')) {
    chartStore.deleteChart(chartId)
  }
}

function handleRenameChart(chartId: string) {
  editingChartId.value = chartId
}

function handleSave(name: string) {
  if (editingChartId.value) {
    chartStore.renameChart(editingChartId.value, name)
    editingChartId.value = null
  } else {
    chartStore.saveChart(name)
  }
  showSaveDialog.value = false
}

const activeChartInfo = computed(() => {
  if (!chartStore.activeChart) return null

  const chart = chartStore.activeChart
  return {
    curves: chart.config.curves.length,
    granularity: chart.config.granularity,
    updated: format(chart.updatedAt, 'MM-dd HH:mm'),
  }
})
</script>

<template>
  <div class="space-y-4">
    <!-- Current Chart Info -->
    <div v-if="chartStore.activeChart" class="p-4 bg-gradient-to-br from-primary-50 to-primary-100/50 rounded-xl border border-primary-200/50 shadow-sm">
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full bg-primary-500" />
        <div class="font-medium text-primary-900">{{ chartStore.activeChart.name }}</div>
      </div>
      <div class="text-xs text-primary-600 mt-1.5 ml-4">
        {{ activeChartInfo?.curves }} 条曲线 · 更新于 {{ activeChartInfo?.updated }}
      </div>
    </div>

    <!-- Saved Charts List -->
    <div v-if="chartStore.savedCharts.length > 1" class="space-y-2">
      <h4 class="text-sm font-medium text-gray-600 flex items-center gap-2">
        <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        已保存的图表
      </h4>
      <ChartItem
        v-for="chart in chartStore.savedCharts"
        :key="chart.id"
        :chart="chart"
        :active="chart.id === chartStore.activeChartId"
        @select="handleSelectChart"
        @delete="handleDeleteChart"
        @rename="handleRenameChart"
      />
    </div>

    <!-- Save Button -->
    <button
      type="button"
      class="w-full px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 rounded-xl transition-all duration-150 shadow-button hover:shadow-button-hover active:scale-[0.98]"
      @click="showSaveDialog = true"
    >
      保存当前图表
    </button>

    <!-- Save Dialog -->
    <ChartSaveDialog
      v-model="showSaveDialog"
      :initial-name="chartStore.activeChart?.name || ''"
      @save="handleSave"
    />
  </div>
</template>