'use client'

import { ReactNode, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
// import { useRouter } from 'next/navigation' // 👈 ไม่ต้องใช้ useRouter อีกต่อไป

type RoleGuardProps = {
  children: ReactNode
  allowedRoles: string[]
}

const RoleGuard = ({ children, allowedRoles }: RoleGuardProps) => {
  const { user, loading } = useAuth()
  // const router = useRouter() // ❌ ลบการใช้งาน useRouter

  // 1. [Logic] ตรวจสอบสิทธิ์ (Role Check)
  const hasAccess = useMemo(() => {
    // 1.1 ถ้ายังโหลด หรือ User เป็น null (Middleware ควรจัดการไปแล้ว)
    if (loading || !user) {
      return false
    }

    const userRoles = user.role || []

    // 1.2 เช็คว่า User มี Role ที่ได้รับอนุญาตหรือไม่
    return allowedRoles.some(allowedRole => userRoles.includes(allowedRole))
  }, [user, loading, allowedRoles])


  // 2. [Render] จัดการ Loading State
  if (loading) {
    return <p>Loading content...</p> // *ใช้ Loading Spinner ของ Theme
  }

  // 3. [Render] จัดการการเข้าถึง (ตัวซ่อน)
  if (hasAccess) {
    return <>{children}</> // ✅ มีสิทธิ์: แสดงเนื้อหา
  } else {
    // ❌ ไม่มีสิทธิ์: ซ่อนเนื้อหาทั้งหมด (ไม่ Render อะไรเลย)
    // (ถ้า User มาถึงจุดนี้ แสดงว่าเขารู้ Path แต่ Role ไม่ตรง)
    return null
  }
}

export default RoleGuard
