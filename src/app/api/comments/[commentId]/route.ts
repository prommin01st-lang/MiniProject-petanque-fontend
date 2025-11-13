import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/Comment'

// 1. ✍️ Endpoint [DELETE] (สำหรับ "ลบ" Comment)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { commentId: string } }
) {
  const { commentId } = params // 👈 ID ของ Comment ที่จะลบ

  // 1.1 ✍️ [บังคับ] ต้องมี Token
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 1.2 ✍️ เรียก .NET API (DELETE /api/Comment/{commentId})
    const response = await fetch(`${BACKEND_URL}/${commentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`, // 👈 แนบ Token (Backend จะเช็คสิทธิ์ Admin/เจ้าของ)
      },
    })

    if (response.status === 204) { // (ลบสำเร็จ)
      return new NextResponse(null, { status: 204 })
    }

    // (ถ้า 403 Forbidden - ไม่มีสิทธิ์ลบ)
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
