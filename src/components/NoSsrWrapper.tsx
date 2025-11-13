'use client'
import { useEffect, useState, ReactNode } from 'react'

const NoSsrWrapper = ({ children }: { children: ReactNode }) => {
  const [mounted, setMounted] = useState(false)

  // 1. Component จะ Mount บน Client เท่านั้น
  useEffect(() => {
    setMounted(true)
  }, [])

  // 2. ถ้ายังไม่ Mount (คืออยู่บน Server) จะ return null
  if (!mounted) {
    return null
  }

  // 3. ถ้า Mount แล้ว (อยู่บน Client) ค่อย Render ลูก
  return <>{children}</>
}
export default NoSsrWrapper;
