import type { SavedChart, ChartConfig } from '@/types/chart'
import type { AggregationResult } from '@/types/filter'

// In-memory chart storage
let savedCharts: SavedChart[] = []
let nextId = 1

// Initialize with a default chart
export function initializeChartStore(): void {
  if (savedCharts.length === 0) {
    savedCharts.push({
      id: 'chart-default',
      name: '默认图表',
      config: {
        timeRange: {
          start: new Date(Date.now() - 3600000), // 1 hour ago
          end: new Date(),
        },
        curves: [],
        granularity: 'minute',
      },
      data: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }
}

// Chart API
export const chartApi = {
  // Get all saved charts
  getCharts(): SavedChart[] {
    return [...savedCharts]
  },

  // Get chart by ID
  getChartById(id: string): SavedChart | undefined {
    return savedCharts.find(chart => chart.id === id)
  },

  // Create a new chart
  createChart(name: string, config: ChartConfig, data: AggregationResult[] = []): SavedChart {
    const chart: SavedChart = {
      id: `chart-${nextId++}`,
      name,
      config,
      data,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    savedCharts.push(chart)
    return chart
  },

  // Update an existing chart
  updateChart(id: string, updates: Partial<Omit<SavedChart, 'id' | 'createdAt'>>): SavedChart | undefined {
    const index = savedCharts.findIndex(chart => chart.id === id)
    if (index === -1) return undefined

    savedCharts[index] = {
      ...savedCharts[index],
      ...updates,
      updatedAt: new Date(),
    }
    return savedCharts[index]
  },

  // Delete a chart
  deleteChart(id: string): boolean {
    const index = savedCharts.findIndex(chart => chart.id === id)
    if (index === -1) return false

    savedCharts.splice(index, 1)
    return true
  },

  // Rename a chart
  renameChart(id: string, name: string): SavedChart | undefined {
    return this.updateChart(id, { name })
  },

  // Update chart data snapshot
  updateChartData(id: string, data: AggregationResult[]): SavedChart | undefined {
    return this.updateChart(id, { data })
  },

  // Update chart config
  updateChartConfig(id: string, config: ChartConfig): SavedChart | undefined {
    return this.updateChart(id, { config })
  },
}