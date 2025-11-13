import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers' // 👈 [สำคัญ] Import cookies

const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "สถานะ Like")
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params // 👈 ID ของบทความ

  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value

  try {
    const response = await fetch(`${BACKEND_URL}/${id}/like-status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // 3. ✍️ [ส่ง Token] (ถ้ามี)
        ...(token && { Authorization: `Bearer ${token}` })
      },
      cache: 'no-store', // 👈 (บังคับให้ดึงใหม่เสมอ)
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data) // 👈 (ส่ง { likeCount, isLikedByCurrentUser })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
