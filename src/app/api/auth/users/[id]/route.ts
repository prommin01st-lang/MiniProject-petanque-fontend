import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// Endpoint [PUT] สำหรับแก้ไข User
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { id } = params

  if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const body = await request.json()

  try {
    // 📌 ยิง PUT ไปที่ .NET Backend
    const response = await fetch(`http://localhost:5139/api/Auth/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { id } = await params // 👈 ID ของ User ที่จะลบ

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    // 2. ยิง Request DELETE ไปยัง .NET Backend
    const response = await fetch(`http://localhost:5139/api/Auth/users/${id}`, {
      method: 'DELETE', // 👈 ใช้ DELETE
      headers: {
        Authorization: `Bearer ${token}`, // แนบ Token Admin
      },
    })

    if (!response.ok) {
      // 3. ถ้า Backend ตอบ Error (เช่น 400 You cannot delete your own account)
      const errorData = await response.json()
      return NextResponse.json(errorData, { status: response.status })
    }

    // 4. ถ้าสำเร็จ (.NET จะตอบ 204 No Content)
    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ message: 'Backend service is unavailable.' }, { status: 503 })
  }
}
