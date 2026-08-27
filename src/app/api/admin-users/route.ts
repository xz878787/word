import { hash } from "bcryptjs"
import { desc, eq } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { adminUsers } from "@/db/schema"
import { requireSystemAdmin, toPublicAdminUser } from "@/lib/server-auth"

export async function GET(request: NextRequest) {
  if (!(await requireSystemAdmin(request))) {
    return NextResponse.json({ error: "无权访问" }, { status: 401 })
  }

  const users = await db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt))
  return NextResponse.json({ users: users.map(toPublicAdminUser) })
}

export async function POST(request: NextRequest) {
  if (!(await requireSystemAdmin(request))) {
    return NextResponse.json({ error: "无权访问" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const name = typeof body?.name === "string" ? body.name.trim() : ""
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const role = body?.role === "system_admin" ? "system_admin" : "admin"

  if (!name || !email || password.length < 6) {
    return NextResponse.json({ error: "请填写有效的姓名、邮箱和至少 6 位密码" }, { status: 400 })
  }

  const [existing] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)

  if (existing) {
    return NextResponse.json({ error: "该邮箱已被使用" }, { status: 409 })
  }

  const [user] = await db
    .insert(adminUsers)
    .values({ name, email, passwordHash: await hash(password, 12), role })
    .returning()

  return NextResponse.json({ user: toPublicAdminUser(user) }, { status: 201 })
}
