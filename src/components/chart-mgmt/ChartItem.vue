<script setup lang="ts">
import { computed } from 'vue'
import type { SavedChart } from '@/types/chart'
import { format } from 'date-fns'

const props = defineProps<{
  chart: SavedChart
  active?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', chartId: string): void
  (e: 'delete', chartId: string): void
  (e: 'rename', chartId: string): void
}>()

const chartInfo = computed(() => ({
  curves: props.chart.config.curves.length,
  updated: format(props.chart.updatedAt, 'MM-dd HH:mm'),
}))
</script>

<template>
  <div
    :class="[
      'p-3 rounded-lg border cursor-pointer transition-colors group',
      active
        ? 'bg-primary-50 border-primary-300'
        : 'bg-gray-50 border-gray-200 hover:border-primary-300',
    ]"
    @click="emit('select', chart.id)"
  >
    <div class="flex items-center justify-between">
      <div class="font-medium text-gray-900">{{ chart.name }}</div>
      <div class="hidden group-hover:flex items-center gap-1">
        <button
          type="button"
          class="p-1 text-gray-400 hover:text-gray-600 rounded"
          @click.stop="emit('rename', chart.id)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <button
          type="button"
          class="p-1 text-gray-400 hover:text-red-500 rounded"
          @click.stop="emit('delete', chart.id)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
    <div class="text-xs text-gray-500 mt-1">
      {{ chartInfo.curves }} 条曲线 · {{ chartInfo.updated }}
    </div>
  </div>
</template>