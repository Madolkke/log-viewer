import { computed } from 'vue'
import { useCalibrationStore } from '@/stores/useCalibrationStore'
import { useLogStore } from '@/stores/useLogStore'
import type { DeviceCalibration } from '@/types/calibration'

export function useTimeCalibration() {
  const calibrationStore = useCalibrationStore()
  const logStore = useLogStore()

  const calibrations = computed(() => calibrationStore.calibrationList)
  const hasCalibrations = computed(() => calibrationStore.hasCalibrations)
  const devices = computed(() => logStore.devices)

  function getCalibrationByDeviceId(deviceId: string): DeviceCalibration | undefined {
    return calibrationStore.getCalibrationByDeviceId(deviceId)
  }

  function setCalibration(deviceId: string, deviceName: string, offsetSeconds: number): DeviceCalibration {
    return calibrationStore.setCalibration(deviceId, deviceName, offsetSeconds)
  }

  function deleteCalibration(deviceId: string): boolean {
    return calibrationStore.deleteCalibration(deviceId)
  }

  function applyCalibration(timestamp: Date, deviceId: string): Date {
    return calibrationStore.applyCalibration(timestamp, deviceId)
  }

  function resetAllCalibrations() {
    calibrationStore.resetAllCalibrations()
  }

  // Get all devices with their calibration info
  const deviceCalibrationList = computed(() => {
    return devices.value.map(deviceId => {
      const calibration = getCalibrationByDeviceId(deviceId)
      return {
        deviceId,
        deviceName: deviceId,
        offsetSeconds: calibration?.offsetSeconds ?? 0,
        hasCalibration: !!calibration,
      }
    })
  })

  return {
    calibrations,
    hasCalibrations,
    devices,
    deviceCalibrationList,
    getCalibrationByDeviceId,
    setCalibration,
    deleteCalibration,
    applyCalibration,
    resetAllCalibrations,
  }
}