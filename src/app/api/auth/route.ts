// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    // 1. ดึง accessToken จาก HttpOnly Cookie
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value
    if (!token) {
      console.log('Authentication required')
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
    }

    // 2. ส่ง request ไปยัง API ภายนอกพร้อมแนบ Bearer Token
    const externalApiResponse = await fetch('http://localhost:5139/api/Auth', { // This endpoint should return the current user's data
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` // แนบ Token ใน Header
      }
    })

    // 3. ตรวจสอบว่า API ภายนอกตอบกลับสำเร็จหรือไม่
    if (!externalApiResponse.ok) {
      // ถ้าไม่สำเร็จ (เช่น 401) ให้ส่งต่อสถานะและข้อความ error (ถ้ามี)
      const errorData = await externalApiResponse.text(); // อ่าน error เป็น text
      console.log('Authentication failed:', errorData)
      return NextResponse.json({ message: errorData || 'Authentication failed' }, { status: externalApiResponse.status });
    }

    // 4. ถ้าสำเร็จ, อ่าน response เป็น text และส่งกลับไป
    // แก้ไข: อ่าน response เป็น JSON เพื่อส่งต่อข้อมูลผู้ใช้
    const userData = await externalApiResponse.json();

    return NextResponse.json(userData, { status: 200 });
  } catch (error) {
    console.error('Get user API route error:', error)

    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 })
  }
}
