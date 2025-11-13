import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// 1. ✍️ Endpoint [POST] (สำหรับมาร์คว่าอ่านแล้ว)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await params // 👈 นี่คือ ID ของ Noti ที่จะอัปเดต

  // 2. ดึง Token
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 3. ✍️ ยิง Request ไปยัง .NET Backend
    // (เราใช้ POST ตามที่ .NET Endpoint กำหนดไว้)
    const response = await fetch(`http://localhost:5139/api/Notification/read/${id}`, {
      method: 'POST', // 👈 สั่งอัปเดต (Mark as read)
      headers: {
        Authorization: `Bearer ${token}`, // 👈 แนบ Token
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }


    // 4. ✍️ (สำเร็จ) .NET จะตอบ 200 OK พร้อม message
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error marking notification as read:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
