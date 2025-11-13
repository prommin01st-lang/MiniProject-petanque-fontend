import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "บทความที่เผยแพร่แล้ว" ทั้งหมด)
export async function GET(request: NextRequest) {

  // (API นี้เป็น Public [AllowAnonymous] ไม่ต้องใช้ Token)

  try {
    // ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch(`${BACKEND_URL}/public`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // 👈 (บังคับให้ดึงใหม่เสมอ)
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
