'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { Card, CardContent, Typography, Button, Box } from '@mui/material'
import type { ThemeColor } from '@core/types' // 👈 Import Type สีจาก Theme

// 1. ✍️ [Type] กำหนด Props ที่ Component นี้จะรับ
type QuickAccessCardProps = {
  title: string
  description: string
  icon: string // 👈 ชื่อ Class ของ BoxIcon (เช่น 'bx-user')
  href: string // 👈 URL ที่จะลิงก์ไป
  color?: ThemeColor // 👈 สีของ Theme (เช่น 'primary', 'success', 'error')
}

const QuickAccessCard = ({
  title,
  description,
  icon,
  href,
  color = 'primary' // 👈 สีเริ่มต้น
}: QuickAccessCardProps) => {

  return (
    <Card>
      <CardContent className='flex flex-col items-center text-center'>

        {/* 2. ✍️ [Icon] (ใช้ Box และ sx เพื่อใช้สีจาก Theme) */}
        <Box
          className='flex items-center justify-center rounded-full p-3 mb-4'
          sx={{
            // ใช้วิธีนี้เพื่อให้ได้สี Opacity ที่ถูกต้องจาก Theme
            backgroundColor: `var(--mui-palette-${color}-lightOpacity)`,
            color: `var(--mui-palette-${color}-main)`
          }}
        >
          <i className={`${icon} text-4xl`} />
        </Box>

        {/* 3. ✍️ [Text] (ดึงจาก Props) */}
        <Typography variant='h6' className='mb-2'>{title}</Typography>
        <Typography variant='body2' className='mb-4'>{description}</Typography>

        {/* 4. ✍️ [Button] (ใช้ component={Link} เพื่อเปลี่ยนปุ่มเป็น Next.js Link) */}
        <Button
          variant='contained'
          color={color}
          component={Link} // 👈 ทำให้ปุ่มเป็น Link
          href={href}      // 👈 ลิงก์ไปที่ href
        >
          Go
        </Button>
      </CardContent>
    </Card>
  )
}

export default QuickAccessCard
