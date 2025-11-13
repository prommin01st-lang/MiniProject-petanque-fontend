import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/todo/items'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "รายการย่อย" ในบอร์ด)
export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  // 1.1 ✍️ ดึง Category ID จาก Query String
  const categoryId = request.nextUrl.searchParams.get('categoryId')
  if (!categoryId) {
    return NextResponse.json({ message: 'categoryId is required' }, { status: 400 })
  }

  try {
    // 1.2 ✍️ เรียก .NET API (GET /api/todo/items/{categoryId})
    const response = await fetch(`${BACKEND_URL}/${categoryId}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}

// 2. ✍️ Endpoint [POST] (สำหรับสร้าง "รายการย่อย" ใหม่)
export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (เช่น { "title": "...", "categoryId": 1, ... })

  try {
    // 2.1 ✍️ เรียก .NET API (POST /api/todo/items)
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
