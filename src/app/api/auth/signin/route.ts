import { compare } from "bcryptjs"
import { eq } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { adminUsers } from "@/db/schema"
import { createSession, setSessionCookie, toPublicAdminUser } from "@/lib/server-auth"

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""

  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)

  if (!user || !(await compare(password, user.passwordHash))) {
    return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 })
  }

  const session = await createSession(user.id)
  const response = NextResponse.json({ user: toPublicAdminUser(user) })
  setSessionCookie(response, session.token, session.expiresAt)
  return response
}
