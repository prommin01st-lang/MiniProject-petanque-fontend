import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/todo/categories'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "บอร์ด" ของฉัน)
export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    const response = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}

// 2. ✍️ Endpoint [POST] (สำหรับสร้าง "บอร์ด" ใหม่)
export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (เช่น { "title": "Course Work" })

  try {
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
