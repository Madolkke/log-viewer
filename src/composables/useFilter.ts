import type { Filter, TextFilter, SeverityFilter, TimeFilter } from '@/types/filter'
import type { Severity } from '@/types/log'
import { computed } from 'vue'
import { useFilterStore } from '@/stores/useFilterStore'

export function useFilter() {
  const filterStore = useFilterStore()

  const filters = computed(() => filterStore.filters)
  const activeFilter = computed(() => filterStore.activeFilter)
  const hasFilters = computed(() => filterStore.hasFilters)
  const enabledFilters = computed(() => filterStore.enabledFilters)

  function addTextFilter(
    field: 'device' | 'module' | 'type' | 'serial' | 'summary',
    value?: string,
    matchMode?: 'contains' | 'exact' | 'regex'
  ): TextFilter {
    return filterStore.addTextFilter(field, value, matchMode)
  }

  function addSeverityFilter(values?: Severity[]): SeverityFilter {
    return filterStore.addSeverityFilter(values)
  }

  function addTimeFilter(start?: Date | null, end?: Date | null): TimeFilter {
    return filterStore.addTimeFilter(start, end)
  }

  function removeFilter(filterId: string) {
    filterStore.removeFilter(filterId)
  }

  function updateFilter(filterId: string, updates: Partial<Filter>) {
    filterStore.updateFilter(filterId, updates)
  }

  function toggleFilter(filterId: string) {
    filterStore.toggleFilter(filterId)
  }

  function clearFilters() {
    filterStore.clearFilters()
  }

  return {
    filters,
    activeFilter,
    hasFilters,
    enabledFilters,
    addTextFilter,
    addSeverityFilter,
    addTimeFilter,
    removeFilter,
    updateFilter,
    toggleFilter,
    clearFilters,
  }
}