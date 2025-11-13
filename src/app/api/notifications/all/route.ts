import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server' // 👈 1. [เพิ่ม] Import NextRequest
import { cookies } from 'next/headers'

// 2. [แก้ไข] เปลี่ยนเป็น (request: NextRequest)
export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) return NextResponse.json({ message: 'Auth required' }, { status: 401 })

  // 3. [เพิ่ม] ดึง Query Params (page, pageSize) จาก URL
  const searchParams = request.nextUrl.search
  // (searchParams จะเป็น "?page=1&pageSize=10")

  try {
    // 4. [แก้ไข] ส่งต่อ Query Params ไปยัง .NET
    const response = await fetch(`http://localhost:5139/api/Notification/all${searchParams}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    })

    const data = await response.json() // 👈 (ตอนนี้ data คือ PaginatedResultDto)
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
