<script setup lang="ts">
import { ref } from 'vue'
import type { AggregationGranularity } from '@/types/filter'
import { useFilterStore } from '@/stores/useFilterStore'
import { useChartStore } from '@/stores/useChartStore'
import FilterItem from './FilterItem.vue'
import { AppButton } from '@/components/common'

const filterStore = useFilterStore()
const chartStore = useChartStore()

const curveName = ref('')

const granularityOptions = [
  { value: 'second', label: '秒' },
  { value: 'minute', label: '分钟' },
  { value: 'hour', label: '小时' },
  { value: 'day', label: '天' },
]

function addTextFilter() {
  filterStore.addTextFilter('device')
}

function addSeverityFilter() {
  filterStore.addSeverityFilter([6, 7])
}

function createCurveFromFilters() {
  if (filterStore.enabledFilters.length === 0) return
  const name = curveName.value || `曲线 ${chartStore.currentCurves.length + 1}`
  chartStore.addCurve([...filterStore.enabledFilters], name)
  filterStore.clearFilters()
  curveName.value = ''
}

function setGranularity(value: string) {
  chartStore.setGranularity(value as AggregationGranularity)
}
</script>

<template>
  <div class="bg-gray-50 border-b border-gray-200 p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <h3 class="font-semibold text-gray-900 flex items-center gap-2">
        <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        过滤器配置
      </h3>
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-500">聚合粒度:</span>
        <select
          :value="chartStore.granularity"
          class="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-150"
          @change="setGranularity(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="opt in granularityOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- Filter List -->
    <div v-if="filterStore.filters.length === 0" class="text-gray-500 text-center py-6 bg-white rounded-xl border border-gray-200 mb-4">
      <svg class="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
      点击下方按钮添加过滤器
    </div>

    <div v-else class="space-y-2 mb-4">
      <FilterItem
        v-for="filter in filterStore.filters"
        :key="filter.id"
        :filter="filter"
        @remove="filterStore.removeFilter(filter.id)"
        @toggle="filterStore.toggleFilter(filter.id)"
      />
    </div>

    <!-- Add Filter Buttons -->
    <div class="flex gap-2 mb-4">
      <button
        type="button"
        class="px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 flex items-center gap-2 transition-all duration-150 shadow-sm"
        @click="addTextFilter"
      >
        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        文本过滤
      </button>
      <button
        type="button"
        class="px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 flex items-center gap-2 transition-all duration-150 shadow-sm"
        @click="addSeverityFilter"
      >
        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        级别过滤
      </button>
    </div>

    <!-- Create Curve Button -->
    <div v-if="filterStore.enabledFilters.length > 0" class="pt-4 border-t border-gray-200">
      <div class="flex items-center gap-2">
        <input
          v-model="curveName"
          type="text"
          placeholder="曲线名称（可选）"
          class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-150"
        />
        <AppButton @click="createCurveFromFilters">
          添加曲线
        </AppButton>
      </div>
    </div>
  </div>
</template>