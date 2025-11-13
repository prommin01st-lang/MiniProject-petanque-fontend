'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, Typography, Button } from '@mui/material'
import { useAuth } from '@/contexts/AuthContext' // 👈 1. [Import] เรายังต้องใช้ useAuth (เพื่อเช็ค isAuthenticated)
import { toast } from 'react-toastify' // 👈 2. [Import] ใช้ Toastify
import { NotificationsType } from '@/types/notificationTypes'

// 3. ✍️ [เพิ่ม] Import Notification Type (คุณต้องมี Type นี้จากที่อื่น)


const UnreadNotificationsCard = () => {
  const { isAuthenticated } = useAuth() // 👈 4. [ใช้] ดึงสถานะล็อกอิน
  const [notifications, setNotifications] = useState<NotificationsType[]>([])
  const [loading, setLoading] = useState(true)
  const [isReading, setIsReading] = useState(false) // State สำหรับปุ่ม

  // 5. ✍️ [Fetch] ดึงข้อมูล Noti (เหมือนใน NavbarContent)
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isAuthenticated) { // 👈 (ป้องกันการ Fetch ถ้ายังไม่ล็อกอิน)
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const response = await fetch('/api/notifications')
        if (response.ok) {
          const data = await response.json()
          setNotifications(data)
        } else {
          setNotifications([])
        }
      } catch (error) {
        console.error('Widget: Failed to fetch notifications:', error)
        setNotifications([])
      }
      setLoading(false)
    }

    fetchNotifications()
  }, [isAuthenticated]) // 👈 ดึงใหม่เมื่อสถานะล็อกอินเปลี่ยน

  // 6. ✍️ [Logic] คำนวณจำนวน Noti ที่ยังไม่อ่าน
  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.isRead).length
  }, [notifications])

  // 7. ✍️ [Handler] ฟังก์ชันสำหรับ Mark All As Read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return

    setIsReading(true)
    try {
      // 8. ✍️ เรียก API "read-all"
      const response = await fetch('/api/notifications/read-all', { method: 'POST' })

      if (response.ok) {
        toast.success('Marked all notifications as read!')
        // 9. ✍️ อัปเดต State ภายในของ Widget นี้
        setNotifications(currentNotis =>
          currentNotis.map(n => ({ ...n, isRead: true }))
        )
      } else {
        toast.error('Failed to mark all as read.')
      }
    } catch (error) {
      toast.error('An error occurred.')
    } finally {
      setIsReading(false)
    }
  }

  // 10. ✍️ [Guard Clause] ถ้ากำลังโหลด หรือ ไม่มี Noti ที่ยังไม่อ่าน
  if (loading || unreadCount === 0) {
    return null // 👈 ไม่ต้องแสดง Widget
  }

  // 11. ✍️ [Render] UI ของ Widget
  return (
    <Card className='shadow-lg'>
      <CardContent className='flex flex-col sm:flex-row justify-between items-center p-4 gap-4'>
        <div className='flex items-center gap-x-3'>
          <i className='bx bxs-bell-ring text-4xl text-warning-500' />
          <div>
            <Typography variant='h6' className='font-bold text-warning-600'>
              {unreadCount} UNREAD NOTIFICATIONS
            </Typography>
            <Typography variant='body2' className='text-gray-500'>
              You have {unreadCount} new alerts waiting for review.
            </Typography>
          </div>
        </div>

        <Button
          variant='contained'
          color='warning' // 👈 ใช้สีให้เข้า Theme
          size='small'
          onClick={handleMarkAllAsRead}
          disabled={isReading}
        >
          {isReading ? 'Processing...' : 'Mark All As Read'}
        </Button>
      </CardContent>
    </Card>
  )
}

export default UnreadNotificationsCard
