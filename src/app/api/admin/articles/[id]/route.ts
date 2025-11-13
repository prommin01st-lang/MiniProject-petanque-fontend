import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = 'http://localhost:5139/api/Article'

// 1. ✍️ Endpoint [PUT] (Admin: อัปเดตบทความ)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { id } = params
  if (!token) return NextResponse.json({ message: 'Auth required' }, { status: 401 })

  const body = await request.json() // (UpdateArticleDto)

  try {
    const response = await fetch(`${BACKEND_URL}/${id}`, {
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

// 2. ✍️ Endpoint [DELETE] (Admin: ลบบทความ)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  const { id } = params
  if (!token) return NextResponse.json({ message: 'Auth required' }, { status: 401 })

  try {
    const response = await fetch(`${BACKEND_URL}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })

    if (response.status === 204) {
      return new NextResponse(null, { status: 204 })
    }
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
