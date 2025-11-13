import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// 1. ✍️ Endpoint [GET] (สำหรับดึง User ทั้งหมด)
export async function GET() {

  // 2. ดึง Token (ต้องเป็น Admin)
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 3. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch('http://localhost:5139/api/Auth/users', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, // 👈 แนบ Token (Admin)
      },
    })

    const data = await response.json()

    if (!response.ok) {
      // 4. (ถ้า Token ไม่ใช่ Admin, .NET จะตอบ 403 Forbidden)
      return NextResponse.json(data, { status: response.status })
    }

    // 5. ✍️ ส่ง Array ของ User (id, username) กลับไปให้ Form
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
