<script setup lang="ts">
import { ref } from 'vue'
import { useCalibrationStore } from '@/stores/useCalibrationStore'
import { useLogStore } from '@/stores/useLogStore'

const calibrationStore = useCalibrationStore()
const logStore = useLogStore()

const editingDevice = ref<string | null>(null)
const editValue = ref(0)

// Get all devices with their calibration info
const deviceList = ref(
  logStore.devices.map(deviceId => {
    const calibration = calibrationStore.getCalibrationByDeviceId(deviceId)
    return {
      deviceId,
      offsetSeconds: calibration?.offsetSeconds ?? 0,
    }
  })
)

function startEdit(deviceId: string, currentOffset: number) {
  editingDevice.value = deviceId
  editValue.value = currentOffset
}

function saveEdit() {
  if (editingDevice.value) {
    calibrationStore.setCalibration(
      editingDevice.value,
      editingDevice.value,
      editValue.value
    )
    editingDevice.value = null
  }
}

function cancelEdit() {
  editingDevice.value = null
}

function resetAll() {
  if (confirm('确定要重置所有时间校准吗？')) {
    calibrationStore.resetAllCalibrations()
  }
}

function formatOffset(seconds: number): string {
  if (seconds === 0) return '0'
  const sign = seconds > 0 ? '+' : ''
  return `${sign}${seconds}秒`
}
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-gray-500 leading-relaxed">
      为每个设备设置时间偏移量（秒），用于校准时间戳。
    </p>

    <!-- Device List -->
    <div class="space-y-1.5 max-h-80 overflow-y-auto pr-1">
      <div
        v-for="device in deviceList"
        :key="device.deviceId"
        class="flex items-center justify-between p-3 bg-gray-50/50 rounded-xl group hover:bg-gray-50 transition-colors"
      >
        <span class="text-sm text-gray-700 font-mono">{{ device.deviceId }}</span>

        <div v-if="editingDevice === device.deviceId" class="flex items-center gap-2">
          <input
            v-model.number="editValue"
            type="number"
            class="w-20 px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 hover:border-gray-400 transition-colors"
            @keyup.enter="saveEdit"
            @keyup.esc="cancelEdit"
          />
          <span class="text-xs text-gray-400">秒</span>
          <button
            type="button"
            class="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
            @click="saveEdit"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </button>
          <button
            type="button"
            class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            @click="cancelEdit"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-else class="flex items-center gap-2">
          <span
            :class="[
              'text-sm font-mono px-2 py-0.5 rounded-lg transition-colors',
              device.offsetSeconds !== 0 ? 'text-primary-600 font-medium bg-primary-50' : 'text-gray-500',
            ]"
          >
            {{ formatOffset(device.offsetSeconds) }}
          </span>
          <button
            type="button"
            class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 opacity-0 group-hover:opacity-100 rounded-lg transition-all"
            @click="startEdit(device.deviceId, device.offsetSeconds)"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex justify-between items-center pt-3 border-t border-gray-100">
      <button
        type="button"
        class="text-sm text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors"
        @click="resetAll"
      >
        重置全部
      </button>
      <span
        :class="[
          'text-xs px-2 py-0.5 rounded-full',
          calibrationStore.hasCalibrations ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500',
        ]"
      >
        {{ calibrationStore.hasCalibrations ? '已配置校准' : '无校准配置' }}
      </span>
    </div>
  </div>
</template>