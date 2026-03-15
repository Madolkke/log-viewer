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
    <div v-if="chartStore.activeChart" class="p-3 bg-primary-50 rounded-lg border border-primary-200">
      <div class="font-medium text-primary-900">{{ chartStore.activeChart.name }}</div>
      <div class="text-xs text-primary-700 mt-1">
        {{ activeChartInfo?.curves }} 条曲线 · 更新于 {{ activeChartInfo?.updated }}
      </div>
    </div>

    <!-- Saved Charts List -->
    <div v-if="chartStore.savedCharts.length > 1" class="space-y-2">
      <h4 class="text-sm font-medium text-gray-700">已保存的图表</h4>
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
      class="w-full px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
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