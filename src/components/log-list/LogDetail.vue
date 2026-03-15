<script setup lang="ts">
import { computed } from 'vue'
import type { Log } from '@/types/log'
import { SEVERITY_INFO } from '@/constants/severity'
import { LogTypeLabels } from '@/types/log'
import { format } from 'date-fns'
import { AppModal, AppButton } from '@/components/common'

const props = defineProps<{
  log: Log | null
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const severityInfo = computed(() =>
  props.log ? SEVERITY_INFO[props.log.severity] : null
)

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <AppModal :model-value="modelValue" title="日志详情" size="lg" @update:model-value="emit('update:modelValue', $event)">
    <div v-if="log" class="space-y-4">
      <!-- Timestamp -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">时间</span>
        <span class="col-span-3 text-sm font-mono">
          {{ format(log.timestamp, 'yyyy-MM-dd HH:mm:ss') }}
        </span>
      </div>

      <!-- Device -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">设备</span>
        <span class="col-span-3 text-sm">{{ log.device }}</span>
      </div>

      <!-- Module -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">模块</span>
        <span class="col-span-3 text-sm">{{ log.module }}</span>
      </div>

      <!-- Severity -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">级别</span>
        <div class="col-span-3">
          <span
            class="px-2 py-1 text-sm rounded"
            :style="{
              backgroundColor: severityInfo?.bgColor,
              color: severityInfo?.color,
            }"
          >
            {{ severityInfo?.label }} - {{ severityInfo?.description }}
          </span>
        </div>
      </div>

      <!-- Type -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">类型</span>
        <span class="col-span-3 text-sm">{{ log.type }}</span>
      </div>

      <!-- Serial -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">序号</span>
        <span class="col-span-3 text-sm font-mono">{{ log.serial }}</span>
      </div>

      <!-- Summary -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">摘要</span>
        <span class="col-span-3 text-sm">{{ log.summary }}</span>
      </div>

      <!-- Line -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">行号</span>
        <span class="col-span-3 text-sm font-mono">{{ log.line }}</span>
      </div>

      <!-- Log Type -->
      <div class="grid grid-cols-4 gap-2">
        <span class="text-sm text-gray-500">日志类型</span>
        <span class="col-span-3 text-sm">{{ LogTypeLabels[log.logType] }}</span>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end">
        <AppButton variant="secondary" @click="close">关闭</AppButton>
      </div>
    </template>
  </AppModal>
</template>