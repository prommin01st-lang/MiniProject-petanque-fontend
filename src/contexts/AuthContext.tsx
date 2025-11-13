'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import type { AuthContextType, AuthUser } from '@/types/users' // 👈 (Type ที่คุณ Import)

// 2. สร้าง Context ขึ้นมาพร้อมค่าเริ่มต้น
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ✍️ [เพิ่ม] ตัวแปรกัน Refresh วนลูป
let isRefreshing = false;

// 3. สร้าง Provider Component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // ✍️ [เพิ่ม] ฟังก์ชันบังคับ Logout
  const logoutAndRedirect = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/login'); // 👈 (ใช้ router.push ดีกว่า)
  }

  // ✍️ [เพิ่ม] ฟังก์ชันพยายาม "ต่ออายุ" Token
  const attemptTokenRefresh = async (): Promise<boolean> => {
    if (isRefreshing) return false; // (ป้องกันการเรียกซ้ำซ้อน)
    isRefreshing = true;

    try {
      // (เรียก "ตัวกลาง" /api/auth/refresh-token/route.ts)
      const response = await fetch('/api/auth/refresh-token', {
        method: 'POST',
      });

      if (response.ok) {
        return true; // 👈 ต่ออายุสำเร็จ
      }
      return false; // 👈 ต่ออายุล้มเหลว
    } catch (error) {
      return false;
    } finally {
      isRefreshing = false;
    }
  }

  const checkUserSession = async () => {
    try {
      const response = await fetch('/api/auth', { cache: 'no-store' })

      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
      }
      // ✍️ [แก้ไข] ถ้าเจอ 401 (Token หมดอายุ)
      else if (response.status === 401) {

        const refreshSuccess = await attemptTokenRefresh();

        if (refreshSuccess) {
          // 🔄 ถ้าต่ออายุสำเร็จ -> "ลองดึงข้อมูล User ใหม่อีกครั้ง"
          await checkUserSession(); // (เรียกตัวเองซ้ำ)
        } else {
          // 🛑 ถ้าต่ออายุ "ล้มเหลว" -> Logout
          await logoutAndRedirect();
        }
      } else {
        setUser(null)
      }
    } catch (error) {
      setUser(null)
      console.error('Failed to fetch user session:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshUser = async () => {
    await checkUserSession()
  }

  // ✍️ [แก้ไข] ลบ useEffect ที่ซ้ำซ้อนออก (เหลืออันเดียว)
  useEffect(() => {
    const publicPages = ['/login', '/register']
    if (publicPages.includes(pathname)) {
      setLoading(false)
      return
    }

    checkUserSession()
  }, [pathname])

  const logout = async () => {
    await logoutAndRedirect(); // 👈 (ใช้ฟังก์ชันใหม่)
  }

  // ✍️ [แก้ไข] ส่ง 'refreshUser' ออกไปใน value (แก้ Error TS2741)
  const value = { user, isAuthenticated: !!user, loading, logout, refreshUser }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// 4. สร้าง Custom Hook (โค้ดเดิม)
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
