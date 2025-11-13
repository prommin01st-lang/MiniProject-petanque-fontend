import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// 1. ✍️ Endpoint [DELETE] (สำหรับลบ Noti)
//    (params: { id: string }) จะถูกส่งมาอัตโนมัติจากชื่อโฟลเดอร์ [id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await params // 👈 นี่คือ ID ของ Noti ที่จะลบ

  // 2. ดึง Token
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 3. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch(`http://localhost:5139/api/Notification/${id}`, {
      method: 'DELETE', // 👈 สั่งลบ
      headers: {
        Authorization: `Bearer ${token}`, // 👈 แนบ Token
      },
    })

    if (!response.ok) {
      // (ถ้า .NET ตอบ 404 หรือ 500)
      return NextResponse.json(
        { message: 'Failed to delete notification' },
        { status: response.status }
      )
    }

    // 4. ✍️ (สำเร็จ) .NET จะตอบ 204 No Content
    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('Error deleting notification:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
