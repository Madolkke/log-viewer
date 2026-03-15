import { CURVE_COLORS } from '@/constants/colors'

// 已分配的颜色索引
let colorIndex = 0

// 重置颜色索引
export function resetColorIndex(): void {
  colorIndex = 0
}

// 获取下一个颜色
export function getNextColor(): string {
  const color = CURVE_COLORS[colorIndex % CURVE_COLORS.length]
  colorIndex++
  return color
}

// 根据ID生成确定性颜色 (用于保持同一曲线颜色一致)
export function getColorForId(id: string): string {
  // 简单的字符串哈希
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // 转换为32位整数
  }
  const index = Math.abs(hash) % CURVE_COLORS.length
  return CURVE_COLORS[index]
}

// 生成随机颜色
export function generateRandomColor(): string {
  const letters = '0123456789abcdef'
  let color = '#'
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}

// 调整颜色亮度
export function adjustColorBrightness(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = (num >> 16) + amt
  const G = (num >> 8 & 0x00FF) + amt
  const B = (num & 0x0000FF) + amt
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1)
}

// 获取颜色透明度版本
export function getColorWithOpacity(color: string, opacity: number): string {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}