<script setup lang="ts">
import type { TextFilter } from '@/types/filter'
import { useFilterStore } from '@/stores/useFilterStore'
import { AppInput, AppSelect } from '@/components/common'

const props = defineProps<{
  filter: TextFilter
}>()

const filterStore = useFilterStore()

const matchModeOptions = [
  { value: 'contains', label: '包含' },
  { value: 'exact', label: '精确匹配' },
  { value: 'regex', label: '正则表达式' },
]

function updateValue(value: string | number) {
  filterStore.updateFilter(props.filter.id, { value: String(value) })
}

function updateMatchMode(matchMode: string | number | null) {
  filterStore.updateFilter(props.filter.id, { matchMode: String(matchMode) as any })
}
</script>

<template>
  <div class="flex items-center gap-2">
    <AppSelect
      :model-value="filter.matchMode"
      :options="matchModeOptions"
      size="sm"
      @update:model-value="updateMatchMode"
    />
    <AppInput
      :model-value="filter.value"
      placeholder="输入关键词..."
      size="sm"
      class="flex-1"
      @update:model-value="updateValue"
    />
  </div>
</template>