// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    // 1. ดึง accessToken จาก HttpOnly Cookie ที่เบราว์เซอร์ส่งมาให้
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value

    // 2. ถ้าไม่มี token ให้ส่งสถานะ 401 Unauthorized กลับไป
    if (!token) {
      return NextResponse.json({ message: 'Authentication required. Please login.' }, { status: 401 })
    }

    // 3. ส่ง request ไปยัง API ภายนอกสำหรับ Admin พร้อมแนบ Bearer Token
    const externalApiResponse = await fetch('http://localhost:5139/api/Auth/admin-only', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` // แนบ Token ใน Authorization Header
      }
    })

    // 4. ส่งต่อ response ที่ได้จาก API ภายนอกกลับไปยัง client
    const data = await externalApiResponse.json()

    return NextResponse.json(data, { status: externalApiResponse.status })
  } catch (error) {
    console.error('Admin-only API route error:', error)

    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 })
  }
}
