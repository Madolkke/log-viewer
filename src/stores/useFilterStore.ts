import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Filter, TextFilter, SeverityFilter, TimeFilter } from '@/types/filter'
import type { Severity } from '@/types/log'
import { generateId } from '@/utils/helpers'

export const useFilterStore = defineStore('filters', () => {
  // State
  const filters = ref<Filter[]>([])
  const activeFilterIndex = ref<number | null>(null)

  // Computed
  const activeFilter = computed(() =>
    activeFilterIndex.value !== null ? filters.value[activeFilterIndex.value] : null
  )

  const hasFilters = computed(() => filters.value.length > 0)

  const enabledFilters = computed(() =>
    filters.value.filter(f => f.enabled)
  )

  // Actions
  function addTextFilter(
    field: 'device' | 'module' | 'type' | 'serial' | 'summary',
    value: string = '',
    matchMode: 'contains' | 'exact' | 'regex' = 'contains'
  ): TextFilter {
    const filter: TextFilter = {
      id: generateId(),
      field,
      value,
      matchMode,
      enabled: true,
    }
    filters.value.push(filter)
    return filter
  }

  function addSeverityFilter(values: Severity[] = []): SeverityFilter {
    const filter: SeverityFilter = {
      id: generateId(),
      field: 'severity',
      values,
      enabled: true,
    }
    filters.value.push(filter)
    return filter
  }

  function addTimeFilter(start: Date | null = null, end: Date | null = null): TimeFilter {
    const filter: TimeFilter = {
      id: generateId(),
      field: 'timestamp',
      start,
      end,
      enabled: true,
    }
    filters.value.push(filter)
    return filter
  }

  function removeFilter(filterId: string) {
    const index = filters.value.findIndex(f => f.id === filterId)
    if (index !== -1) {
      filters.value.splice(index, 1)
      if (activeFilterIndex.value === index) {
        activeFilterIndex.value = null
      } else if (activeFilterIndex.value !== null && activeFilterIndex.value > index) {
        activeFilterIndex.value--
      }
    }
  }

  function updateFilter(filterId: string, updates: Partial<Filter>) {
    const filter = filters.value.find(f => f.id === filterId)
    if (filter) {
      Object.assign(filter, updates)
    }
  }

  function toggleFilter(filterId: string) {
    const filter = filters.value.find(f => f.id === filterId)
    if (filter) {
      filter.enabled = !filter.enabled
    }
  }

  function setActiveFilter(index: number | null) {
    activeFilterIndex.value = index
  }

  function clearFilters() {
    filters.value = []
    activeFilterIndex.value = null
  }

  function duplicateFilter(filterId: string): Filter | undefined {
    const filter = filters.value.find(f => f.id === filterId)
    if (!filter) return undefined

    const newFilter = JSON.parse(JSON.stringify(filter))
    newFilter.id = generateId()
    newFilter.enabled = true
    filters.value.push(newFilter)
    return newFilter
  }

  return {
    // State
    filters,
    activeFilterIndex,

    // Computed
    activeFilter,
    hasFilters,
    enabledFilters,

    // Actions
    addTextFilter,
    addSeverityFilter,
    addTimeFilter,
    removeFilter,
    updateFilter,
    toggleFilter,
    setActiveFilter,
    clearFilters,
    duplicateFilter,
  }
})