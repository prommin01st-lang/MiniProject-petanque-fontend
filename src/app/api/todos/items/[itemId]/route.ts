import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/todo/items'

// 1. ✍️ Endpoint [PUT] (สำหรับอัปเดต "รายการย่อย")
export async function PUT(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { itemId } = params // 👈 ID ของ Item
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (เช่น { "isCompleted": true, "priority": "High" })

  try {
    const response = await fetch(`${BACKEND_URL}/${itemId}`, { // 👈 ส่ง ID ไปใน URL
      method: 'PUT',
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

// 2. ✍️ Endpoint [DELETE] (สำหรับลบ "รายการย่อย")
export async function DELETE(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { itemId } = params // 👈 ID ของ Item
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    const response = await fetch(`${BACKEND_URL}/${itemId}`, { // 👈 ส่ง ID ไปใน URL
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (response.status === 204) { // (ถ้าลบสำเร็จ .NET จะตอบ 204)
      return new NextResponse(null, { status: 204 })
    }
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
