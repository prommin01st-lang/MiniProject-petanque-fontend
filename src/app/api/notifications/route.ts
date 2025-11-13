import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// 1. ✍️ Endpoint [GET] (สำหรับดึง Noti ทั้งหมด)
// นี่คือฟังก์ชันที่ /api/notifications จะเรียกใช้
export async function GET() {

  // 2. ดึง accessToken จาก Cookie
  const cookieStore = await cookies() // 👈 1. Await (รอ) ให้ได้ "กล่อง" มาก่อน
  const token = cookieStore.get('accessToken')?.value // 👈 2. ค่อย "หยิบ" (get) ออกจากกล่อง

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  try {
    // 3. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch('http://localhost:5139/api/Notification', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, // 👈 แนบ Token ไปด้วย
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    // 4. ✍️ ส่ง Array ของ Noti กลับไปให้ React (NavbarContent)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}


// 2. ✍️ (เพิ่มฟังก์ชัน POST ใหม่นี้เข้าไป)
export async function POST(request: NextRequest) {

  // 3. ดึง Token (เพื่อเช็คว่าเป็น Admin)
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  // 4. ดึงข้อมูลจาก Form (Title, Subtitle, targetUserIds)
  const body = await request.json()

  try {
    // 5. ✍️ ยิง Request ไปยัง .NET Backend
    const response = await fetch('http://localhost:5139/api/Notification', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, // 👈 แนบ Token (Admin)
      },
      body: JSON.stringify(body), // 👈 ส่งข้อมูล Form ไป
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    // 6. ✍️ (สำเร็จ) .NET จะตอบ 200 OK
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating notification:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
