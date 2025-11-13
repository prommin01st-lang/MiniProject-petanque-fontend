import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Auth/refresh-token'

// 1. ✍️ Endpoint [POST] (สำหรับ "ต่ออายุ" Token)
export async function POST(request: NextRequest) {

  // 2. ✍️ ดึง "RefreshToken" และ "UserId" จาก HttpOnly Cookie
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value
  const userId = cookieStore.get('userId')?.value // (เราต้องใช้ UserId ด้วย)

  if (!refreshToken || !userId) {
    return NextResponse.json({ message: 'No refresh token available.' }, { status: 401 })
  }

  try {
    // 3. ✍️ สร้าง Body ที่ .NET ต้องการ (ตามรูป image_af9801.png)
    const requestBody = {
      refreshToken: refreshToken,
      userId: userId
    }

    // 4. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    const data = await response.json()

    if (!response.ok) {
      // (ถ้า RefreshToken หมดอายุ .NET จะตอบ 401)
      return NextResponse.json(data, { status: response.status })
    }

    // 5. ✍️ [สำคัญ] ถ้าต่ออายุสำเร็จ -> "ตั้งค่า" Cookie ใหม่
    // (data = TokenResponseDto { accessToken, refreshToken })

    // (ตั้ง AccessToken - สำหรับ API Routes)
    cookieStore.set('accessToken', data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60, // 1 ชั่วโมง
      path: '/',
    })

    // (ตั้ง RefreshToken ใหม่ - .NET อาจจะส่งอันใหม่มาให้)
    cookieStore.set('refreshToken', data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 วัน
      path: '/',
    })

    // (UserId ไม่ต้องตั้งใหม่ เพราะไม่เปลี่ยน)

    return NextResponse.json(data) // (ส่ง Token ใหม่กลับไปให้ AuthContext)

  } catch (error) {
    console.error('Error refreshing token:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
