import type { DeviceCalibration } from '@/types/calibration'

// In-memory calibration storage
let calibrations: Map<string, DeviceCalibration> = new Map()

// Initialize calibration store
export function initializeCalibrationStore(): void {
  // Default: no calibration
}

// Calibration API
export const calibrationApi = {
  // Get all calibrations
  getCalibrations(): DeviceCalibration[] {
    return Array.from(calibrations.values())
  },

  // Get calibration for a device
  getCalibrationByDeviceId(deviceId: string): DeviceCalibration | undefined {
    return calibrations.get(deviceId)
  },

  // Set calibration for a device
  setCalibration(deviceId: string, deviceName: string, offsetSeconds: number): DeviceCalibration {
    const calibration: DeviceCalibration = {
      deviceId,
      deviceName,
      offsetSeconds,
      updatedAt: new Date(),
    }
    calibrations.set(deviceId, calibration)
    return calibration
  },

  // Delete calibration for a device
  deleteCalibration(deviceId: string): boolean {
    return calibrations.delete(deviceId)
  },

  // Apply calibration to a timestamp
  applyCalibration(timestamp: Date, deviceId: string): Date {
    const calibration = calibrations.get(deviceId)
    if (!calibration) return timestamp

    return new Date(timestamp.getTime() + calibration.offsetSeconds * 1000)
  },

  // Batch apply calibrations
  batchSetCalibrations(calibrationList: Array<{ deviceId: string; deviceName: string; offsetSeconds: number }>): DeviceCalibration[] {
    const results: DeviceCalibration[] = []
    for (const item of calibrationList) {
      const calibration = this.setCalibration(item.deviceId, item.deviceName, item.offsetSeconds)
      results.push(calibration)
    }
    return results
  },

  // Reset all calibrations
  resetAllCalibrations(): void {
    calibrations.clear()
  },
}