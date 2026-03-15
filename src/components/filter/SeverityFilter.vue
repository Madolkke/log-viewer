<script setup lang="ts">
import type { SeverityFilter } from '@/types/filter'
import type { Severity } from '@/types/log'
import { SEVERITY_INFO } from '@/constants/severity'
import { useFilterStore } from '@/stores/useFilterStore'

const props = defineProps<{
  filter: SeverityFilter
}>()

const filterStore = useFilterStore()

const severityLevels: Severity[] = [1, 2, 3, 4, 5, 6, 7]

function toggleSeverity(severity: Severity) {
  const values = [...props.filter.values] as Severity[]
  const index = values.indexOf(severity)

  if (index === -1) {
    values.push(severity)
  } else {
    values.splice(index, 1)
  }

  filterStore.updateFilter(props.filter.id, { values })
}

function isSelected(severity: Severity): boolean {
  return props.filter.values.includes(severity)
}

function selectAll() {
  filterStore.updateFilter(props.filter.id, { values: [...severityLevels] })
}

function clearAll() {
  filterStore.updateFilter(props.filter.id, { values: [] })
}
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-1.5 mb-2">
      <button
        v-for="severity in severityLevels"
        :key="severity"
        type="button"
        :class="[
          'px-2.5 py-1 text-xs font-medium rounded-lg transition-all duration-150',
          isSelected(severity)
            ? 'text-white shadow-sm'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        ]"
        :style="isSelected(severity) ? { backgroundColor: SEVERITY_INFO[severity].color } : {}"
        @click="toggleSeverity(severity)"
      >
        {{ SEVERITY_INFO[severity].label }}
      </button>
    </div>
    <div class="flex gap-3">
      <button
        type="button"
        class="text-xs text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-2 py-0.5 rounded transition-colors"
        @click="selectAll"
      >
        全选
      </button>
      <button
        type="button"
        class="text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 py-0.5 rounded transition-colors"
        @click="clearAll"
      >
        清除
      </button>
    </div>
  </div>
</template>