'use client'

// React Imports
import { useState, useEffect } from 'react' // 👈 (มีอยู่แล้ว)

// Third-party Imports
import classnames from 'classnames'

// Component Imports
import NavToggle from './NavToggle'
import ModeDropdown from '@components/layout/shared/ModeDropdown'
import UserDropdown from '@components/layout/shared/UserDropdown'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import NotificationDropdown from '../shared/NotificationsDropdown'

// Type Import
import { NotificationsType } from '@/types/notificationTypes'


// Auth Import
import { useAuth } from '@/contexts/AuthContext' // 👈 1. [เพิ่ม] Import useAuth
import NoSsrWrapper from '@/components/NoSsrWrapper'
import GlobalSearch from '../shared/GlobalSearch'

const NavbarContent = () => {
  //
  // 👇 1. [FIX] เพิ่ม useState (แก้ Error 1, 2, 4)
  //
  const [notifications, setNotifications] = useState<NotificationsType[]>([])
  const { isAuthenticated } = useAuth() // 👈 3. [เพิ่ม] ดึงสถานะการล็อกอิน

  // useEffect ของคุณ (ถูกต้องแล้ว)
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('/api/notifications') // (เรียก GET)

        if (response.ok) {
          const data = await response.json()
          setNotifications(data)
        } else {
          console.error('Failed to fetch notifications')
          setNotifications([])
        }
      } catch (error) {
        console.error('Error fetching notifications:', error)
      }
    }


    if (isAuthenticated) {
      fetchNotifications()
    }
  }, [isAuthenticated])

  //
  // 👇 2. [FIX] สร้าง Function ที่จะส่งให้ลูก (แก้ Error 3)
  // (นี่คือ Logic ที่เราจะเชื่อมต่อ API "Mark as Read" และ "Delete")
  //

  const handleRead = async (id: string, newReadState: boolean) => {
    // 1. อัปเดต UI ทันที (Optimistic Update)
    setNotifications(currentNotis =>
      currentNotis.map(n => (n.id === id ? { ...n, isRead: newReadState } : n))
    )

    // 2. เรียก API [POST] "read" (ที่เราจะสร้างในขั้นตอนต่อไป)
    // (ตอนนี้จะยัง Error 404 แต่เราจะทำต่อ)
    await fetch(`/api/notifications/read/${id}`, {
      method: 'POST'
    })
  }

  const handleRemove = async (id: string) => {
    // 1. อัปเดต UI ทันที
    setNotifications(currentNotis => currentNotis.filter(n => n.id !== id))

    // 2. เรียก API [DELETE]
    await fetch(`/api/notifications/${id}`, {
      method: 'DELETE'
    })
  }

  const handleReadAll = async () => {
    // 1. อัปเดต UI ทันที
    setNotifications(currentNotis =>
      currentNotis.map(n => ({ ...n, isRead: true }))
    )

    // 2. เรียก API [POST] "read-all"
    await fetch(`/api/notifications/read-all`, {
      method: 'POST'
    })
  }

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <NavToggle />
        <ModeDropdown />
        <GlobalSearch />
      </div>
      <div className='flex items-center'>
        {/*
        // 👇 3. [FIX] ส่ง State และ Functions ลงไปเป็น Props
        */}
        {isAuthenticated &&
          (
            <NotificationDropdown
              notifications={notifications}
              onRead={handleRead}
              onRemove={handleRemove}
              onReadAll={handleReadAll}
            />
          )
        }
        <NoSsrWrapper>
          <UserDropdown />
        </NoSsrWrapper>
      </div>
    </div>
  )
}

export default NavbarContent
