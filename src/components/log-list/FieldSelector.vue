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
  <div class="flex items-center gap-2 flex-wrap">
    <span class="text-xs text-gray-500">显示:</span>
    <label
      v-for="field in fields"
      :key="field"
      class="inline-flex items-center gap-1 text-xs cursor-pointer"
    >
      <input
        v-model="visibleFields![field]"
        type="checkbox"
        class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
      />
      {{ fieldLabels[field] }}
    </label>
  </div>
</template>