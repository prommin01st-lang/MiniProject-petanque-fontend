import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Auth/chat-users'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "รายชื่อเพื่อนแชท")
export async function GET(request: NextRequest) {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 2. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', // (รายชื่อ User ควรดึงใหม่)
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    // 3. ✍️ ส่ง Array (UserOptionDto) กลับไป
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching chat users:', error)
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
