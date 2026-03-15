<script setup lang="ts">
import { ref } from 'vue'
import type { Curve } from '@/types/filter'
import { useChartStore } from '@/stores/useChartStore'
import { AppModal, AppInput, AppButton } from '@/components/common'

const props = defineProps<{
  curve: Curve
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const chartStore = useChartStore()
const name = ref(props.curve.name)
const isOpen = ref(true)

function handleSave() {
  chartStore.updateCurve(props.curve.id, { name: name.value })
  isOpen.value = false
}
</script>

<template>
  <AppModal v-model="isOpen" title="编辑曲线" size="sm" @close="emit('close')">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">曲线名称</label>
        <AppInput v-model="name" placeholder="输入曲线名称" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">颜色</label>
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg border border-gray-300"
            :style="{ backgroundColor: curve.color }"
          />
          <span class="text-sm text-gray-500">{{ curve.color }}</span>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">过滤器</label>
        <ul class="text-sm text-gray-600 space-y-1">
          <li v-for="filter in curve.filters" :key="filter.id" class="flex items-center gap-2">
            <span class="font-medium">{{ filter.field }}:</span>
            <span v-if="'value' in filter">{{ filter.value || '(空)' }}</span>
            <span v-else-if="'values' in filter">{{ (filter.values as number[]).join(', ') }}</span>
          </li>
        </ul>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton variant="secondary" @click="isOpen = false">取消</AppButton>
        <AppButton @click="handleSave">保存</AppButton>
      </div>
    </template>
  </AppModal>
</template>