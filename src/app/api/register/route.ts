// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // 1. รับข้อมูล username และ password จาก request body
    const body = await request.json()
    const { username, password } = body

    // 2. ตรวจสอบข้อมูลเบื้องต้น
    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 })
    }

    // 3. ส่ง request ไปยัง API ภายนอกสำหรับ register
    const externalApiResponse = await fetch('http://localhost:5139/api/Auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })

    // 4. ส่งต่อ response ที่ได้จาก API ภายนอกกลับไปยัง client โดยตรง
    const data = await externalApiResponse.json()
    console.log('Register API response:', data)


    return NextResponse.json(data, { status: externalApiResponse.status })
  } catch (error) {
    console.error('Register API route error:', error)

    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 })
  }
}
