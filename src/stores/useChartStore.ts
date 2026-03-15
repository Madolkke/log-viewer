import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SavedChart, ChartConfig } from '@/types/chart'
import type { Curve, AggregationGranularity, AggregationResult, Filter } from '@/types/filter'
import type { TimeRange } from '@/types/log'
import { chartApi, initializeChartStore } from '@/api/chartApi'
import { logApi } from '@/api/logApi'
import { generateId } from '@/utils/helpers'
import { getNextColor } from '@/utils/colorGenerator'

export const useChartStore = defineStore('charts', () => {
  // State
  const savedCharts = ref<SavedChart[]>([])
  const activeChartId = ref<string | null>(null)
  const currentCurves = ref<Curve[]>([])
  const granularity = ref<AggregationGranularity>('minute')
  const timeRange = ref<TimeRange>({ start: new Date(), end: new Date() })
  const queryResults = ref<Record<string, AggregationResult[]>>({})
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const activeChart = computed(() =>
    savedCharts.value.find(c => c.id === activeChartId.value)
  )

  const hasCurves = computed(() => currentCurves.value.length > 0)

  const visibleCurves = computed(() =>
    currentCurves.value.filter(c => c.visible)
  )

  // Actions
  async function initialize() {
    initializeChartStore()
    savedCharts.value = chartApi.getCharts()

    if (savedCharts.value.length > 0) {
      activeChartId.value = savedCharts.value[0].id
      loadChart(savedCharts.value[0].id)
    }
  }

  function loadChart(chartId: string) {
    const chart = chartApi.getChartById(chartId)
    if (!chart) return

    activeChartId.value = chartId
    currentCurves.value = [...chart.config.curves]
    granularity.value = chart.config.granularity
    timeRange.value = { ...chart.config.timeRange }
    queryResults.value = {}
  }

  function addCurve(filters: Filter[], name?: string): Curve {
    const curve: Curve = {
      id: generateId(),
      name: name || `曲线 ${currentCurves.value.length + 1}`,
      color: getNextColor(),
      filters,
      visible: true,
    }
    currentCurves.value.push(curve)
    return curve
  }

  function removeCurve(curveId: string) {
    const index = currentCurves.value.findIndex(c => c.id === curveId)
    if (index !== -1) {
      currentCurves.value.splice(index, 1)
      delete queryResults.value[curveId]
    }
  }

  function updateCurve(curveId: string, updates: Partial<Curve>) {
    const curve = currentCurves.value.find(c => c.id === curveId)
    if (curve) {
      Object.assign(curve, updates)
    }
  }

  function toggleCurveVisibility(curveId: string) {
    const curve = currentCurves.value.find(c => c.id === curveId)
    if (curve) {
      curve.visible = !curve.visible
    }
  }

  function setGranularity(newGranularity: AggregationGranularity) {
    granularity.value = newGranularity
  }

  function setTimeRange(newTimeRange: TimeRange) {
    timeRange.value = { ...newTimeRange }
  }

  async function executeQuery() {
    isLoading.value = true
    error.value = null

    try {
      const newResults: Record<string, AggregationResult[]> = {}

      for (const curve of currentCurves.value) {
        const result = logApi.getAggregation(
          curve.filters,
          granularity.value,
          timeRange.value.start,
          timeRange.value.end
        )

        newResults[curve.id] = result.map(point => ({
          timestamp: point.timestamp,
          count: point.value,
          curveId: curve.id,
        }))
      }

      queryResults.value = newResults
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Query failed'
      console.error('Query failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  function saveChart(name: string): SavedChart {
    const config: ChartConfig = {
      timeRange: { ...timeRange.value },
      curves: [...currentCurves.value],
      granularity: granularity.value,
    }

    const chart = chartApi.createChart(name, config)
    savedCharts.value = chartApi.getCharts()
    activeChartId.value = chart.id

    return chart
  }

  function updateCurrentChart(): SavedChart | undefined {
    if (!activeChartId.value) return undefined

    const config: ChartConfig = {
      timeRange: { ...timeRange.value },
      curves: [...currentCurves.value],
      granularity: granularity.value,
    }

    const chart = chartApi.updateChartConfig(activeChartId.value, config)
    if (chart) {
      savedCharts.value = chartApi.getCharts()
    }

    return chart
  }

  function deleteChart(chartId: string) {
    chartApi.deleteChart(chartId)
    savedCharts.value = chartApi.getCharts()

    if (activeChartId.value === chartId) {
      activeChartId.value = savedCharts.value.length > 0 ? savedCharts.value[0].id : null
      if (activeChartId.value) {
        loadChart(activeChartId.value)
      }
    }
  }

  function renameChart(chartId: string, name: string) {
    const chart = chartApi.renameChart(chartId, name)
    if (chart) {
      savedCharts.value = chartApi.getCharts()
    }
    return chart
  }

  function clearCurves() {
    currentCurves.value = []
    queryResults.value = {}
  }

  return {
    // State
    savedCharts,
    activeChartId,
    currentCurves,
    granularity,
    timeRange,
    queryResults,
    isLoading,
    error,

    // Computed
    activeChart,
    hasCurves,
    visibleCurves,

    // Actions
    initialize,
    loadChart,
    addCurve,
    removeCurve,
    updateCurve,
    toggleCurveVisibility,
    setGranularity,
    setTimeRange,
    executeQuery,
    saveChart,
    updateCurrentChart,
    deleteChart,
    renameChart,
    clearCurves,
  }
})