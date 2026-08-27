import { count, eq } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { books, words } from "@/db/schema"
import { toPublicBook } from "@/lib/book-serializer"
import { getSessionUser } from "@/lib/server-auth"

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 })
  }

  const { id } = await context.params
  const body = await request.json().catch(() => null)
  const title = typeof body?.title === "string" ? body.title.trim() : ""
  const coverUrl = typeof body?.coverUrl === "string" ? body.coverUrl.trim() : ""
  const wordCount = Number(body?.wordCount)
  const tags = Array.isArray(body?.tags)
    ? body.tags
        .filter((t: unknown): t is string => typeof t === "string")
        .map((t: string) => t.trim())
        .filter(Boolean)
    : []

  if (!title || !Number.isInteger(wordCount) || wordCount < 0) {
    return NextResponse.json(
      { error: "请填写有效的标题和单词数量" },
      { status: 400 }
    )
  }

  const [book] = await db
    .update(books)
    .set({
      title,
      coverUrl: coverUrl || null,
      wordCount,
      tags,
      updatedAt: new Date(),
    })
    .where(eq(books.id, id))
    .returning()

  if (!book) {
    return NextResponse.json({ error: "单词书不存在" }, { status: 404 })
  }

  return NextResponse.json({ book: toPublicBook(book) })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 })
  }

  const { id } = await context.params
  const [book] = await db.select().from(books).where(eq(books.id, id)).limit(1)

  if (!book) {
    return NextResponse.json({ error: "单词书不存在" }, { status: 404 })
  }

  const [{ value }] = await db
    .select({ value: count() })
    .from(words)
    .where(eq(words.bookId, book.bookId))

  await db.delete(books).where(eq(books.id, id))

  return NextResponse.json({
    ok: true,
    deletedWords: Number(value),
  })
}
