import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// URL ของ .NET Backend
const BACKEND_URL = 'http://localhost:5139/api/Finance'

// 1. ✍️ Endpoint [GET] (สำหรับดึง "ประวัติ" ทั้งหมด)
export async function GET(request: NextRequest) {
  // ดึง Access Token
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value

  // searchParams คือ Object ที่มี Query Params ทั้งหมด (pageNumber, pageSize, type, startDate, endDate)
  const searchParams = request.nextUrl.searchParams;

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  // ✍️ ตั้งค่า Defaults สำหรับ Pagination หากไม่มีค่าส่งมา
  // การ set ค่าใน searchParams นี้จะรวมอยู่ใน searchParams.toString() อัตโนมัติ
  const pageNumber = searchParams.get('pageNumber') || '1';
  const pageSize = searchParams.get('pageSize') || '10';
  searchParams.set('pageNumber', pageNumber);
  searchParams.set('pageSize', pageSize);

  // ✍️ Filter parameters (type, startDate, endDate) จะถูกส่งต่อโดยไม่ต้องแตะต้อง

  try {
    // ✍️ [FIXED] ใช้ searchParams.toString() เพื่อแปลง Object ให้เป็น String Query ที่ถูกต้อง
    const response = await fetch(`${BACKEND_URL}?${searchParams.toString()}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', // ข้อมูลการเงินควรดึงใหม่เสมอ
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error("Error fetching finance transactions:", error)
    return NextResponse.json({ message: 'Backend service unavailable.' }, { status: 503 })
  }
}



// 2. ✍️ Endpoint [POST] (สำหรับ "สร้าง" รายการใหม่)
export async function POST(request: NextRequest) {
  const CookieStore = await cookies()
  const token = CookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  const body = await request.json() // (CreateTransactionDto: { title, amount, type })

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
