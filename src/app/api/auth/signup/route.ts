import { hash } from "bcryptjs"
import { count, eq } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { adminUsers } from "@/db/schema"
import { createSession, setSessionCookie, toPublicAdminUser } from "@/lib/server-auth"

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const name = typeof body?.name === "string" ? body.name.trim() : ""
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""

  if (!name || !email || password.length < 6) {
    return NextResponse.json({ error: "请填写有效的姓名、邮箱和至少 6 位密码" }, { status: 400 })
  }

  const [{ value: userCount }] = await db
    .select({ value: count() })
    .from(adminUsers)

  if (userCount > 0) {
    return NextResponse.json({ error: "系统管理员已存在，请直接登录" }, { status: 403 })
  }

  const [existing] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)

  if (existing) {
    return NextResponse.json({ error: "该邮箱已被注册" }, { status: 409 })
  }

  const [user] = await db
    .insert(adminUsers)
    .values({ name, email, passwordHash: await hash(password, 12) })
    .returning()

  const session = await createSession(user.id)
  const response = NextResponse.json({ user: toPublicAdminUser(user) }, { status: 201 })
  setSessionCookie(response, session.token, session.expiresAt)
  return response
}
