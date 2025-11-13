import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// Endpoint [POST] สำหรับเปลี่ยนรหัสผ่าน
export async function POST(request: NextRequest) {

  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json()

  try {
    // ยิง Request ไปยัง .NET Backend
    const response = await fetch('http://localhost:5139/api/Auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body)
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error('Error changing password:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
