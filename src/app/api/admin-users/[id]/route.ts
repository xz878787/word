import { hash } from "bcryptjs"
import { and, eq, ne } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { adminUsers } from "@/db/schema"
import { requireSystemAdmin, toPublicAdminUser } from "@/lib/server-auth"

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Context) {
  const currentUser = await requireSystemAdmin(request)
  if (!currentUser) {
    return NextResponse.json({ error: "无权访问" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json().catch(() => null)
  const name = typeof body?.name === "string" ? body.name.trim() : ""
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const role = body?.role === "system_admin" ? "system_admin" : "admin"

  if (!name || !email || (password && password.length < 6)) {
    return NextResponse.json({ error: "请填写有效的姓名、邮箱和密码" }, { status: 400 })
  }

  const [duplicate] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(and(eq(adminUsers.email, email), ne(adminUsers.id, id)))
    .limit(1)

  if (duplicate) {
    return NextResponse.json({ error: "该邮箱已被使用" }, { status: 409 })
  }

  const updates: Partial<typeof adminUsers.$inferInsert> = {
    name,
    email,
    role,
    updatedAt: new Date(),
  }
  if (password) updates.passwordHash = await hash(password, 12)

  const [user] = await db
    .update(adminUsers)
    .set(updates)
    .where(eq(adminUsers.id, id))
    .returning()

  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 404 })
  }

  return NextResponse.json({ user: toPublicAdminUser(user) })
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const currentUser = await requireSystemAdmin(request)
  if (!currentUser) {
    return NextResponse.json({ error: "无权访问" }, { status: 401 })
  }

  const { id } = await params
  if (id === currentUser.id) {
    return NextResponse.json({ error: "不能删除当前登录用户" }, { status: 400 })
  }

  const [deleted] = await db
    .delete(adminUsers)
    .where(eq(adminUsers.id, id))
    .returning({ id: adminUsers.id })

  if (!deleted) {
    return NextResponse.json({ error: "用户不存在" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
