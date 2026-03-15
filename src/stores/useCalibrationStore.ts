import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DeviceCalibration } from '@/types/calibration'
import { calibrationApi, initializeCalibrationStore } from '@/api/calibrationApi'

export const useCalibrationStore = defineStore('calibration', () => {
  // State
  const calibrations = ref<Map<string, DeviceCalibration>>(new Map())

  // Computed
  const calibrationList = computed(() =>
    Array.from(calibrations.value.values())
  )

  const hasCalibrations = computed(() =>
    calibrations.value.size > 0
  )

  // Actions
  async function initialize() {
    initializeCalibrationStore()
    const list = calibrationApi.getCalibrations()
    calibrations.value = new Map(list.map(c => [c.deviceId, c]))
  }

  function getCalibrationByDeviceId(deviceId: string): DeviceCalibration | undefined {
    return calibrations.value.get(deviceId)
  }

  function setCalibration(deviceId: string, deviceName: string, offsetSeconds: number): DeviceCalibration {
    const calibration = calibrationApi.setCalibration(deviceId, deviceName, offsetSeconds)
    calibrations.value.set(deviceId, calibration)
    return calibration
  }

  function deleteCalibration(deviceId: string): boolean {
    const result = calibrationApi.deleteCalibration(deviceId)
    if (result) {
      calibrations.value.delete(deviceId)
    }
    return result
  }

  function applyCalibration(timestamp: Date, deviceId: string): Date {
    return calibrationApi.applyCalibration(timestamp, deviceId)
  }

  function resetAllCalibrations() {
    calibrationApi.resetAllCalibrations()
    calibrations.value.clear()
  }

  return {
    // State
    calibrations,

    // Computed
    calibrationList,
    hasCalibrations,

    // Actions
    initialize,
    getCalibrationByDeviceId,
    setCalibration,
    deleteCalibration,
    applyCalibration,
    resetAllCalibrations,
  }
})