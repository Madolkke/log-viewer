import { computed } from 'vue'
import { useChartStore } from '@/stores/useChartStore'
import type { AggregationGranularity, Curve, Filter } from '@/types/filter'
import type { TimeRange } from '@/types/log'

export function useChart() {
  const chartStore = useChartStore()

  const isLoading = computed(() => chartStore.isLoading)
  const error = computed(() => chartStore.error)
  const curves = computed(() => chartStore.currentCurves)
  const granularity = computed(() => chartStore.granularity)
  const timeRange = computed(() => chartStore.timeRange)
  const queryResults = computed(() => chartStore.queryResults)

  // Chart data formatted for ECharts
  const chartData = computed(() => {
    const series: Array<{
      name: string
      data: Array<[number, number]>
      color: string
    }> = []

    chartStore.visibleCurves.forEach(curve => {
      const results = chartStore.queryResults[curve.id] || []
      series.push({
        name: curve.name,
        data: results.map((r: { timestamp: Date; count: number }) => [r.timestamp.getTime(), r.count]),
        color: curve.color,
      })
    })

    return series
  })

  async function executeQuery() {
    await chartStore.executeQuery()
  }

  function addCurve(filters: Filter[], name?: string): Curve {
    return chartStore.addCurve(filters, name)
  }

  function removeCurve(curveId: string) {
    chartStore.removeCurve(curveId)
  }

  function setGranularity(g: AggregationGranularity) {
    chartStore.setGranularity(g)
  }

  function setTimeRange(range: TimeRange) {
    chartStore.setTimeRange(range)
  }

  return {
    isLoading,
    error,
    curves,
    granularity,
    timeRange,
    queryResults,
    chartData,
    executeQuery,
    addCurve,
    removeCurve,
    setGranularity,
    setTimeRange,
  }
}