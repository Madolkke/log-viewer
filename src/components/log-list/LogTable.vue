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
    <div class="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
      <h3 class="font-medium text-gray-900">日志列表</h3>
      <span class="text-sm text-gray-500">{{ formatNumber(displayedLogs.length) }} 条</span>
    </div>

    <!-- Field Selector -->
    <div class="px-4 py-2 border-b border-gray-200 bg-gray-50">
      <FieldSelector v-model="visibleFields" />
    </div>

    <!-- Table Header -->
    <div class="px-4 py-2 border-b border-gray-200 bg-gray-100 text-xs font-medium text-gray-600 flex items-center">
      <div
        v-for="(visible, field) in visibleFields"
        :key="field"
        v-show="visible"
        :class="['truncate cursor-pointer hover:text-gray-900', columnWidths[field]]"
        @click="handleSort(field as keyof Log)"
      >
        <span class="inline-flex items-center gap-1">
          {{ fieldLabels[field] }}
          <svg
            v-if="sortField === field"
            class="w-3 h-3"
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
        <div class="text-gray-500">加载中...</div>
      </div>
      <div v-else-if="displayedLogs.length === 0" class="flex items-center justify-center h-full">
        <div class="text-gray-500">没有匹配的日志</div>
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
    <div class="p-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
      <span class="text-xs text-gray-500">
        显示 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, displayedLogs.length) }} / {{ formatNumber(displayedLogs.length) }}
      </span>
      <div class="flex gap-1">
        <button
          class="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          上一页
        </button>
        <button
          class="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>