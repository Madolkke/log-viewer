<script setup lang="ts">
import { computed } from 'vue'
import type { Log } from '@/types/log'
import { SEVERITY_INFO } from '@/constants/severity'
import { format } from 'date-fns'

const props = defineProps<{
  log: Log
  visibleFields: Record<string, boolean>
  highlighted?: boolean
  selected?: boolean
  columnWidths: Record<string, string>
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

const severityInfo = computed(() => SEVERITY_INFO[props.log.severity])
</script>

<template>
  <div
    :class="[
      'px-4 py-2.5 border-b border-gray-100/80 cursor-pointer transition-all duration-150 flex items-center text-sm',
      highlighted ? 'bg-amber-50/80 border-amber-200' : '',
      selected ? 'bg-primary-50/80 border-primary-200' : '',
      !highlighted && !selected ? (Number(log.id.slice(-1)) % 2 === 0 ? 'bg-white' : 'bg-gray-50/50') : '',
      'hover:bg-gray-100/80 hover:shadow-sm',
    ]"
    @click="emit('click')"
  >
    <!-- Timestamp -->
    <div v-if="visibleFields.timestamp" :class="['text-gray-500 font-mono text-xs', columnWidths.timestamp]">
      {{ format(log.timestamp, 'HH:mm:ss') }}
    </div>

    <!-- Device -->
    <div v-if="visibleFields.device" :class="['text-gray-700 truncate', columnWidths.device]">
      {{ log.device }}
    </div>

    <!-- Module -->
    <div v-if="visibleFields.module" :class="['text-gray-700 truncate', columnWidths.module]">
      {{ log.module }}
    </div>

    <!-- Severity -->
    <div v-if="visibleFields.severity" :class="[columnWidths.severity]">
      <span
        class="px-2 py-0.5 text-xs font-medium rounded-full"
        :style="{
          backgroundColor: severityInfo.bgColor,
          color: severityInfo.color,
        }"
      >
        {{ severityInfo.label }}
      </span>
    </div>

    <!-- Type -->
    <div v-if="visibleFields.type" :class="['text-gray-500 text-xs', columnWidths.type]">
      {{ log.type }}
    </div>

    <!-- Serial -->
    <div v-if="visibleFields.serial" :class="['text-gray-400 font-mono text-xs', columnWidths.serial]">
      {{ log.serial }}
    </div>

    <!-- Summary -->
    <div v-if="visibleFields.summary" :class="['text-gray-800 truncate', columnWidths.summary]">
      {{ log.summary }}
    </div>

    <!-- Line -->
    <div v-if="visibleFields.line" :class="['text-gray-400 font-mono text-xs', columnWidths.line]">
      {{ log.line }}
    </div>

    <!-- Log Type -->
    <div v-if="visibleFields.logType" :class="['text-xs font-medium', columnWidths.logType]">
      <span
        class="px-2 py-0.5 rounded-full"
        :class="log.logType === 'diagnostic' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'"
      >
        {{ log.logType === 'diagnostic' ? '诊断' : '用户' }}
      </span>
    </div>
  </div>
</template>