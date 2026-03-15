<script setup lang="ts">
import type { Filter } from '@/types/filter'
import TextFieldFilter from './TextFieldFilter.vue'
import SeverityFilter from './SeverityFilter.vue'

defineProps<{
  filter: Filter
}>()

const emit = defineEmits<{
  (e: 'remove'): void
  (e: 'toggle'): void
}>()

const fieldLabels: Record<string, string> = {
  device: '设备',
  module: '模块',
  type: '类型',
  serial: '序号',
  summary: '摘要',
  severity: '级别',
  timestamp: '时间',
  line: '行号',
  logType: '日志类型',
}
</script>

<template>
  <div
    class="p-3 border rounded-xl transition-all duration-200"
    :class="filter.enabled ? 'border-gray-200 bg-white shadow-sm hover:shadow' : 'border-gray-100 bg-gray-50/50'"
  >
    <!-- Filter Header -->
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-2">
        <input
          type="checkbox"
          :checked="filter.enabled"
          class="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-4 h-4 cursor-pointer"
          @change="emit('toggle')"
        />
        <span class="text-sm font-medium text-gray-700">
          {{ fieldLabels[filter.field] || filter.field }}
        </span>
      </div>
      <button
        type="button"
        class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-150"
        @click="emit('remove')"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Filter Content -->
    <div class="pl-6">
      <TextFieldFilter
        v-if="['device', 'module', 'type', 'serial', 'summary'].includes(filter.field)"
        :filter="filter as any"
      />
      <SeverityFilter
        v-else-if="filter.field === 'severity'"
        :filter="filter as any"
      />
    </div>
  </div>
</template>