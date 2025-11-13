import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Message'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "ข้อความ" ในห้อง)
export async function GET(
  request: NextRequest,
  { params }: { params: { conversationId: string } }
) {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  const { conversationId } = params // 👈 ID ของห้องแชท
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // ✍️ เรียก .NET API (GET /api/Message/{conversationId})
    const response = await fetch(`${BACKEND_URL}/${conversationId}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', // 👈 (ข้อความควรอัปเดตเสมอ)
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
