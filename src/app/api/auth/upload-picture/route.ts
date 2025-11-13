import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

// Endpoint [POST] (สำหรับรับ FormData และส่งต่อ)
export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value
  if (!token) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
  }

  // 1. ✍️ ดึง FormData จาก Request
  const formData = await request.formData()
  const file = formData.get('file') // (ชื่อ 'file' ต้องตรงกับที่ React ส่งมา)

  if (!file) {
    return NextResponse.json({ message: 'No file found in form data.' }, { status: 400 })
  }

  // (Optional: ตรวจสอบขนาด/ประเภทไฟล์ใน Next.js อีกครั้งก็ได้)

  try {
    // 2. ✍️ ยิง Request ไปยัง .NET Backend (ส่ง FormData ต่อไป)
    const response = await fetch('http://localhost:5139/api/Auth/upload-picture', {
      method: 'POST',
      headers: {
        // 🚨 (สำคัญมาก) "ห้าม" ตั้ง Content-Type เอง
        // Browser (fetch) จะตั้งค่า 'multipart/form-data'
        // พร้อม 'boundary' ที่ถูกต้องให้เองโดยอัตโนมัติ
        Authorization: `Bearer ${token}`,
      },
      body: formData, // 👈 ส่ง FormData ไปตรงๆ
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    // 3. ✍️ (สำเร็จ) ส่ง Path ใหม่กลับไปให้ React
    // (เช่น { profileImageUrl: "/uploads/..." })
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error uploading profile picture:', error)
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
