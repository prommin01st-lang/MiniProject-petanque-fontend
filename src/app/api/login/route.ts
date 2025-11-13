// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // 1. รับข้อมูล username และ password จาก request body
    const body = await request.json()
    const { username, password } = body

    // 2. ตรวจสอบว่ามี username และ password ส่งมาหรือไม่
    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 })
    }

    // 3. ส่ง request ไปยัง API ภายนอก
    const externalApiResponse = await fetch('http://localhost:5139/api/Auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })

    // 4. รับข้อมูลที่ตอบกลับจาก API ภายนอก
    const data = await externalApiResponse.json()

    // 5. ตรวจสอบว่า API ภายนอกตอบกลับสำเร็จหรือไม่
    if (!externalApiResponse.ok) {
      // ถ้าไม่สำเร็จ, ส่ง error message กลับไปที่ client
      return NextResponse.json({ message: data.message || 'Login failed' }, { status: externalApiResponse.status })
    }

    // 6. ถ้าสำเร็จ, สร้าง response และตั้งค่า HttpOnly Cookie
    const response = NextResponse.json({ success: true, message: 'Login successful' })

    response.cookies.set({
      name: 'accessToken',
      value: data.accessToken, // Token ที่ได้จาก API ภายนอก
      // httpOnly: process.env.NODE_ENV === 'prod',
      // secure: process.env.NODE_ENV === 'prod',

      // Gemini Reviews
      httpOnly: true, // ป้องกันการเข้าถึงจาก JavaScript ฝั่ง Client เสมอ
      secure: process.env.NODE_ENV === 'production',


      sameSite: 'lax', // ป้องกัน CSRF
      path: '/', // ทำให้ Cookie ใช้งานได้ทั้งเว็บไซต์
      maxAge: 60 * 60 * 24 // ตั้งค่าอายุ Cookie (ตัวอย่าง: 24 ชั่วโมง)
    })

    return response

  } catch (error) {
    // จัดการกับ error ที่อาจเกิดขึ้นระหว่างการเชื่อมต่อ
    console.error('Login API route error:', error)

    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    )
  }
}
