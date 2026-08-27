import { NextResponse, type NextRequest } from "next/server"

import { getSessionUser, toPublicAdminUser } from "@/lib/server-auth"

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 })
  }
  return NextResponse.json({ user: toPublicAdminUser(user) })
}
