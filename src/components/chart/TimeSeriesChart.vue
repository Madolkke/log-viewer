<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { Curve, AggregationResult } from '@/types/filter'
import type { Annotation } from '@/types/annotation'
import { format } from 'date-fns'

const props = defineProps<{
  curves: Curve[]
  data: Record<string, AggregationResult[]>
  annotations?: Annotation[]
}>()

const emit = defineEmits<{
  (e: 'pointClick', data: { curveId: string; timestamp: Date; value: number }): void
}>()

const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null

// Build ECharts series data
const series = computed(() => {
  return props.curves.map(curve => {
    const data = props.data[curve.id] || []
    return {
      id: curve.id,
      name: curve.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: data.map(d => [d.timestamp.getTime(), d.count]),
      lineStyle: {
        color: curve.color,
        width: 2,
      },
      itemStyle: {
        color: curve.color,
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: curve.color + '40' },
          { offset: 1, color: curve.color + '05' },
        ]),
      },
    }
  })
})

// ECharts options
const chartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
    },
    formatter: (params: any) => {
      if (!params || params.length === 0) return ''
      const time = format(new Date(params[0].data[0]), 'yyyy-MM-dd HH:mm:ss')
      let html = `<div class="font-medium">${time}</div>`
      params.forEach((p: any) => {
        html += `<div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${p.color}"></span>
          <span>${p.seriesName}: ${p.data[1]}</span>
        </div>`
      })
      return html
    },
  },
  legend: {
    show: false,
  },
  grid: {
    left: 60,
    right: 20,
    top: 20,
    bottom: 40,
  },
  xAxis: {
    type: 'time',
    axisLine: {
      lineStyle: {
        color: '#e5e7eb',
      },
    },
    axisLabel: {
      color: '#6b7280',
      fontSize: 11,
      formatter: (value: number) => format(new Date(value), 'HH:mm'),
    },
    splitLine: {
      lineStyle: {
        color: '#f3f4f6',
      },
    },
  },
  yAxis: {
    type: 'value',
    axisLine: {
      show: false,
    },
    axisLabel: {
      color: '#6b7280',
      fontSize: 11,
    },
    splitLine: {
      lineStyle: {
        color: '#f3f4f6',
      },
    },
  },
  dataZoom: [
    {
      type: 'inside',
      xAxisIndex: 0,
    },
  ],
  series: series.value,
}))

// Initialize chart
function initChart() {
  if (!chartRef.value) return

  chart = echarts.init(chartRef.value)
  chart.setOption(chartOption.value)

  // Handle click events
  chart.on('click', (params: any) => {
    if (params.componentType === 'series') {
      emit('pointClick', {
        curveId: params.seriesId,
        timestamp: new Date(params.data[0]),
        value: params.data[1],
      })
    }
  })
}

// Update chart when data changes
watch(chartOption, (option) => {
  if (chart) {
    chart.setOption(option, { notMerge: true })
  }
}, { deep: true })

// Handle resize
function handleResize() {
  chart?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})
</script>

<template>
  <div ref="chartRef" class="w-full h-full" />
</template>