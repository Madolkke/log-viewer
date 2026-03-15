<script setup lang="ts">
const visibleFields = defineModel<Record<string, boolean>>()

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

const fields = Object.keys(fieldLabels)
</script>

<template>
  <div class="flex items-center gap-3 flex-wrap">
    <span class="text-xs text-gray-500 font-medium">显示:</span>
    <label
      v-for="field in fields"
      :key="field"
      class="inline-flex items-center gap-1.5 text-xs cursor-pointer px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors select-none"
    >
      <input
        v-model="visibleFields![field]"
        type="checkbox"
        class="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-3.5 h-3.5"
      />
      <span class="text-gray-600">{{ fieldLabels[field] }}</span>
    </label>
  </div>
</template>