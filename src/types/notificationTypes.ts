import type { ThemeColor } from '@core/types'
import type { CustomAvatarProps } from '@core/components/mui/Avatar'

export type NotificationsType = {
  id: string // 👈 เพิ่ม ID
  title: string
  subtitle: string
  createdAt: string // 👈 เปลี่ยนชื่อ (ตรงกับ API)
  isRead: boolean
  avatarImage?: string // 👈 (ทำให้ field พวกนี้ optional ไปเลยง่ายกว่า)
  avatarIcon?: string
  avatarText?: string
  avatarColor?: ThemeColor
  avatarSkin?: CustomAvatarProps['skin']
}
