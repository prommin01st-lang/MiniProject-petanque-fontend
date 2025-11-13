'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, Typography, Grid2 } from '@mui/material'
import RoleGuard from '@/components/RoleGuard' // 👈 1. [ใช้] RoleGuard

// 2. ✍️ [Type] DTO ที่ตรงกับ .NET (NotificationStatsDto)
type NotificationStats = {
  totalSent: number
  totalUnread: number
  totalRead: number
}

const NotificationStatsCardContent = () => {
  const [stats, setStats] = useState<NotificationStats | null>(null)
  const [loading, setLoading] = useState(true)

  // 3. ✍️ [Fetch] ดึงข้อมูลจาก "ตัวกลาง"
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/notifications/stats') // 👈 เรียก API ตัวกลาง
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        } else {
          console.error('Failed to load notification stats')
        }
      } catch (error) {
        console.error(error)
      }
      setLoading(false)
    }

    fetchStats()
  }, [])

  if (loading) {
    return <Card><CardContent><Typography>Loading Notification Stats...</Typography></CardContent></Card>
  }

  if (!stats) {
    return null // (ถ้าโหลดไม่สำเร็จ ก็ไม่ต้องแสดง Card)
  }

  // 4. ✍️ [Render] แสดงผลสถิติ
  return (
    <Card sx={{ height: '100%' }} className='overflow-visible'>
      <CardContent  >
        <Typography variant='h4' className='mb-4'>Notification Overview</Typography>
        <Grid2 container spacing={3}>
          <Grid2 size={4}> {/* ใช้ Grid22 (size) */}
            <Typography variant='h4' color='primary.main'>{stats.totalSent}</Typography>
            <Typography variant='body2'>Total Sent</Typography>
          </Grid2>
          <Grid2 size={4}>
            <Typography variant='h4' color='error.main'>{stats.totalUnread}</Typography>
            <Typography variant='body2'>Unread</Typography>
          </Grid2>
          <Grid2 size={4}>
            <Typography variant='h4' color='success.main'>{stats.totalRead}</Typography>
            <Typography variant='body2'>Read</Typography>
          </Grid2>
        </Grid2>
      </CardContent>
    </Card>
  )
}

// 5. ✍️ [Export] หุ้มด้วย RoleGuard
const ProtectedNotificationStats = () => (
  <RoleGuard allowedRoles={['Admin']}>
    <NotificationStatsCardContent />
  </RoleGuard>
)

export default ProtectedNotificationStats
