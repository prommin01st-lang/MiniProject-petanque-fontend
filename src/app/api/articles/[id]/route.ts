import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "บทความเดียว")
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params // 👈 ID ของบทความ

  // (API นี้เป็น Public [AllowAnonymous] ไม่ต้องใช้ Token)

  try {
    const response = await fetch(`${BACKEND_URL}/public/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
