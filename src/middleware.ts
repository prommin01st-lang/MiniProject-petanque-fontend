import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 1. ✍️ ฟังก์ชันช่วยถอดรหัส JWT Payload (โดยไม่ต้องใช้ Secret Key)
const decodeJwt = (token: string) => {
  try {
    const parts = token.split('.')
    // Payload คือส่วนที่ 2 (index 1) ของ JWT
    const payload = JSON.parse(atob(parts[1]))
    return payload
  } catch (e) {
    return null
  }
}

// 2. ✍️ [กำหนด] Path ที่ "ไม่" ต้องล็อกอิน (Public Paths)
const PUBLIC_AUTH_PATHS = ['/login', '/register']
const ADMIN_PATHS = ['/admin'] // 👈 Path ที่ต้องเป็น Admin

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('accessToken')?.value

  // --- Logic A: ป้องกันการเข้าหน้า Public ซ้ำ ---
  if (token && PUBLIC_AUTH_PATHS.includes(pathname)) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // ------------------------------------
  // B. การป้องกันหลัก (Protected Paths)
  // ------------------------------------
  const isPublicPath = PUBLIC_AUTH_PATHS.includes(pathname)
  const isAdminPath = ADMIN_PATHS.some(path => pathname.startsWith(path))

  // ถ้าไม่ใช่หน้า Public (Protected)
  if (!isPublicPath) {

    // 1. ❌ กรณีไม่มี Token (ไม่ได้ Login)
    if (!token) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    // 2. 🚨 กรณีมี Token แต่เข้าหน้า ADMIN (RBAC CHECK)
    if (isAdminPath) {
      const decodedToken = decodeJwt(token)

      // ✍️ Claim ที่เราสร้างใน .NET (ใช้ Claim Types)
      // ชื่อ Claim ต้องตรงกับที่ .NET ส่งมาเป๊ะๆ (user.Role)
      const userRole = decodedToken?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']

      // ถ้ามี Token แต่ Role ไม่ใช่ Admin ให้ Redirect ไปหน้า Home
      if (userRole !== 'Admin') {
        return NextResponse.redirect(new URL('/', request.url))
      }
    }

    // 3. ถ้ามี Token และผ่านการตรวจสอบ Role (หรือเข้าหน้า Protected ธรรมดา) อนุญาตให้ผ่าน
  }

  return NextResponse.next()
}

// ------------------------------------
// C. Matcher ที่ครอบคลุมทุก Path ที่ควรถูกตรวจสอบ
// ------------------------------------
export const config = {
  matcher: [
    '/',
    '/home',
    '/about',
    '/login',
    '/register',
    '/admin/:path*',
    '/account-settings',
    '/pages/user-profile',
  ],
}
