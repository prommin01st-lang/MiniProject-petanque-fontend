// d:\NextJs\demosneat\starter-kit\src\app\api\logout\route.ts
// Next Imports
import { cookies } from 'next/headers';
// import Cookies from 'js-cookie'
import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ success: true, message: 'Logout successful' })
  response.cookies.delete('accessToken')
  return response

}
