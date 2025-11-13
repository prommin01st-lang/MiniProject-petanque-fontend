import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Search'

// 1. ✍️ Endpoint [GET] (สำหรับ "ค้นหา")
export async function GET(request: NextRequest) {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  // 2. ✍️ ดึง "query" (คำค้นหา) จาก URL
  const query = request.nextUrl.searchParams.get('query')
  if (!query) {
    return NextResponse.json({ message: 'Query is required' }, { status: 400 })
  }

  try {
    // 3. ✍️ ยิง Request ไปยัง .NET Backend (พร้อม query)
    const response = await fetch(`${BACKEND_URL}?query=${query}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', // 👈 (ผลการค้นหาควรดึงใหม่เสมอ)
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data) // 👈 (ส่ง Array (GlobalSearchResultDto) กลับไป)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
