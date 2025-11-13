import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Message'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "ห้องแชท" ทั้งหมด)
export async function GET() {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    const response = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', // 👈 (ข้อมูลแชทควรดึงใหม่เสมอ)
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}

// 2. ✍️ Endpoint [POST] (สำหรับ "ส่งข้อความ" ใหม่)
export async function POST(request: NextRequest) {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (SendMessageDto: { recipientId, content })

  try {
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
