import { NextResponse, type NextRequest } from "next/server"

import { clearSessionCookie, deleteSession, SESSION_COOKIE } from "@/lib/server-auth"

export async function POST(request: NextRequest) {
  await deleteSession(request.cookies.get(SESSION_COOKIE)?.value)
  const response = NextResponse.json({ success: true })
  clearSessionCookie(response)
  return response
}
