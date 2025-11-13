import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [GET] (Admin: ดึง "ทั้งหมด" รวมฉบับร่าง)
export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) return NextResponse.json({ message: 'Auth required' }, { status: 401 })

  try {
    const response = await fetch(`${BACKEND_URL}/admin`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}

// 2. ✍️ Endpoint [POST] (Admin: สร้างบทความใหม่)
export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) return NextResponse.json({ message: 'Auth required' }, { status: 401 })

  const body = await request.json() // (CreateArticleDto)

  try {
    const response = await fetch(BACKEND_URL, { // (POST /api/Article)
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
