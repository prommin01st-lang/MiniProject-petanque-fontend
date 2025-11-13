'use client'

import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'

import { useAuth } from '../../contexts/AuthContext'

const AuthGuard = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) {
      return // ยังไม่ต้องทำอะไร пока กำลังโหลด
    }

    // กรณีที่ 1: ยังไม่ล็อกอิน และพยายามเข้าหน้าที่ต้องป้องกัน
    if (!isAuthenticated && pathname !== '/login' && pathname !== '/register') {
      router.push('/login')
    }

    // กรณีที่ 2: ล็อกอินอยู่แล้ว และพยายามเข้าหน้า login หรือ register
    if (isAuthenticated && (pathname === '/login' || pathname === '/register')) {
      router.push('/')
    }
  }, [isAuthenticated, loading, pathname, router])

  // ขณะกำลังโหลด ให้แสดงหน้า Loading เพื่อป้องกันการกระพริบของหน้าจอ
  if (loading) {
    return <div>Loading...</div> // หรือจะแสดงเป็น Spinner ก็ได้
  }

  // ถ้าเงื่อนไขการ redirect ไม่ทำงาน (เช่น ล็อกอินแล้วและเข้าหน้า dashboard) ให้แสดงเนื้อหาของหน้านั้นๆ
  if ((isAuthenticated && pathname !== '/login' && pathname !== '/register') || (!isAuthenticated && (pathname === '/login' || pathname === '/register'))) {
    return <>{children}</>
  }

  // ในระหว่างการ redirect หรือกรณีอื่นๆ ให้ return null เพื่อไม่แสดงอะไร
  return null
}

export default AuthGuard
