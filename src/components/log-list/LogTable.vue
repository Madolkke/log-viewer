<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useLogStore } from '@/stores/useLogStore'
import { useUIStore } from '@/stores/useUIStore'
import LogRow from './LogRow.vue'
import FieldSelector from './FieldSelector.vue'
import { formatNumber } from '@/utils/helpers'
import type { Log } from '@/types/log'

const logStore = useLogStore()
const uiStore = useUIStore()

// Visible fields
const visibleFields = ref({
  timestamp: true,
  device: true,
  module: true,
  severity: true,
  type: true,
  serial: false,
  summary: true,
  line: false,
  logType: true,
})

// Sort settings
const sortField = ref<keyof Log>('timestamp')
const sortDirection = ref<'asc' | 'desc'>('desc')

// Displayed logs (sorted)
const displayedLogs = computed(() => {
  const logs = [...logStore.filteredLogs]

  logs.sort((a, b) => {
    const aVal = a[sortField.value]
    const bVal = b[sortField.value]

    if (aVal === bVal) return 0

    let comparison = 0
    if (aVal instanceof Date && bVal instanceof Date) {
      comparison = aVal.getTime() - bVal.getTime()
    } else if (typeof aVal === 'string' && typeof bVal === 'string') {
      comparison = aVal.localeCompare(bVal)
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      comparison = aVal - bVal
    }

    return sortDirection.value === 'asc' ? comparison : -comparison
  })

  return logs
})

// Pagination
const pageSize = 100
const currentPage = ref(1)
const totalPages = computed(() => Math.ceil(displayedLogs.value.length / pageSize))

const pagedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return displayedLogs.value.slice(start, start + pageSize)
})

// Column width classes
const columnWidths: Record<string, string> = {
  timestamp: 'w-36',
  device: 'w-24',
  module: 'w-28',
  severity: 'w-16',
  type: 'w-20',
  serial: 'w-24',
  summary: 'flex-1',
  line: 'w-16',
  logType: 'w-20',
}

// Sort handler
function handleSort(field: keyof Log) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'desc'
  }
}

// Check if log is highlighted
function isHighlighted(log: Log): boolean {
  return uiStore.isLogHighlighted(log.id)
}

// Check if log is selected
function isSelected(log: Log): boolean {
  return uiStore.selectedLogId === log.id
}

// Handle row click
function handleRowClick(log: Log) {
  uiStore.setSelectedLog(log.id)
}

// Pagination handlers
function goToPage(page: number) {
  currentPage.value = Math.max(1, Math.min(page, totalPages.value))
}

function prevPage() {
  goToPage(currentPage.value - 1)
}

function nextPage() {
  goToPage(currentPage.value + 1)
}

// Watch for filter changes to reset page
watch(() => logStore.filteredLogs, () => {
  currentPage.value = 1
}, { deep: true })

// Field labels
const fieldLabels: Record<string, string> = {
  timestamp: '时间',
  device: '设备',
  module: '模块',
  severity: '级别',
  type: '类型',
  serial: '序号',
  summary: '摘要',
  line: '行号',
  logType: '日志类型',
}
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <!-- Header -->
    <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
      <div class="flex items-center gap-2">
        <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 class="font-medium text-gray-900">日志列表</h3>
      </div>
      <span class="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{{ formatNumber(displayedLogs.length) }} 条</span>
    </div>

    <!-- Field Selector -->
    <div class="px-4 py-2 border-b border-gray-100 bg-gray-50/50">
      <FieldSelector v-model="visibleFields" />
    </div>

    <!-- Table Header -->
    <div class="px-4 py-2.5 border-b border-gray-100 bg-gray-50/80 text-xs font-medium text-gray-500 flex items-center uppercase tracking-wide">
      <div
        v-for="(visible, field) in visibleFields"
        :key="field"
        v-show="visible"
        :class="['truncate cursor-pointer hover:text-gray-700 transition-colors duration-150', columnWidths[field]]"
        @click="handleSort(field as keyof Log)"
      >
        <span class="inline-flex items-center gap-1">
          {{ fieldLabels[field] }}
          <svg
            v-if="sortField === field"
            class="w-3 h-3 text-primary-500"
            :class="sortDirection === 'asc' ? 'rotate-180' : ''"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>
    </div>

    <!-- Table Body -->
    <div class="flex-1 overflow-y-auto">
      <div v-if="logStore.isLoading" class="flex items-center justify-center h-full">
        <div class="flex flex-col items-center gap-2 text-gray-400">
          <svg class="w-8 h-8 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>加载中...</span>
        </div>
      </div>
      <div v-else-if="displayedLogs.length === 0" class="flex items-center justify-center h-full">
        <div class="flex flex-col items-center gap-2 text-gray-400">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>没有匹配的日志</span>
        </div>
      </div>
      <div v-else>
        <LogRow
          v-for="log in pagedLogs"
          :key="log.id"
          :log="log"
          :visible-fields="visibleFields"
          :highlighted="isHighlighted(log)"
          :selected="isSelected(log)"
          :column-widths="columnWidths"
          @click="handleRowClick(log)"
        />
      </div>
    </div>

    <!-- Footer -->
    <div class="p-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
      <span class="text-xs text-gray-500">
        显示 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, displayedLogs.length) }} / {{ formatNumber(displayedLogs.length) }}
      </span>
      <div class="flex gap-1">
        <button
          class="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-white hover:border-gray-400 disabled:opacity-40 disabled:hover:bg-gray-50 disabled:hover:border-gray-300 transition-all duration-150 bg-white"
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          上一页
        </button>
        <button
          class="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-white hover:border-gray-400 disabled:opacity-40 disabled:hover:bg-gray-50 disabled:hover:border-gray-300 transition-all duration-150 bg-white"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>