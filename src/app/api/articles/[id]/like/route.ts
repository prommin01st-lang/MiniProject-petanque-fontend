import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [POST] (สำหรับ "กด" Like/Unlike)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await params // 👈 ID ของบทความ

  // 2. ✍️ [บังคับ] ต้องมี Token
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    const response = await fetch(`${BACKEND_URL}/${id}/like`, {
      method: 'POST', // 👈 (Backend .NET ใช้ POST)
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json() // 👈 (รับ { isLiked: true/false })
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
