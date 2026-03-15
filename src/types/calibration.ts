// 时间校准类型定义

// 设备时间校准配置
export interface DeviceCalibration {
  deviceId: string
  deviceName: string
  offsetSeconds: number // 正负秒数
  updatedAt: Date
}

// 校准配置映射
export type CalibrationMap = Map<string, number>

// 校准表单
export interface CalibrationForm {
  deviceId: string
  offsetSeconds: number
}