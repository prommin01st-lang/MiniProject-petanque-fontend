import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Comment'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "Comment ทั้งหมด" ของบทความ)
export async function GET(request: NextRequest) {

  // (API นี้เป็น Public [AllowAnonymous] ไม่ต้องใช้ Token)

  // 1.1 ✍️ ดึง Article ID จาก Query String
  const articleId = request.nextUrl.searchParams.get('articleId')
  if (!articleId) {
    return NextResponse.json({ message: 'articleId is required' }, { status: 400 })
  }

  try {
    // 1.2 ✍️ เรียก .NET API (GET /api/Comment/{articleId})
    const response = await fetch(`${BACKEND_URL}/${articleId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store', // 👈 (บังคับให้ดึงใหม่เสมอ)
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data) // 👈 (ส่ง Array ของ CommentDto)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}

// 2. ✍️ Endpoint [POST] (สำหรับ "สร้าง" Comment ใหม่)
export async function POST(request: NextRequest) {
  // 2.1 ✍️ [บังคับ] ต้องมี Token
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (เช่น { "content": "...", "articleId": 1 })

  try {
    // 2.2 ✍️ เรียก .NET API (POST /api/Comment)
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, // 👈 แนบ Token
      },
      body: JSON.stringify(body),
    })

    const data = await response.json() // 👈 (รับ CommentDto ที่เพิ่งสร้าง)
    if (!response.ok) return NextResponse.json(data, { status: response.status })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}
