import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "สถิติ" Noti)
export async function GET() {

  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 2. ✍️ ยิง Request ไปยัง .NET Backend (อันใหม่)
    const response = await fetch('http://localhost:5139/api/Notification/stats', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`, // 👈 แนบ Token (Admin)
      },
    })

    const data = await response.json()

    if (!response.ok) {
      // (ถ้าไม่ใช่ Admin, .NET จะตอบ 403 Forbidden)
      return NextResponse.json(data, { status: response.status })
    }

    // 3. ✍️ ส่งสถิติ (TotalSent, TotalUnread) กลับไปให้ React
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching notification stats:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
