import { desc, eq } from "drizzle-orm"
import { NextResponse, type NextRequest } from "next/server"

import { db } from "@/db"
import { books } from "@/db/schema"
import { toPublicBook } from "@/lib/book-serializer"
import { getSessionUser } from "@/lib/server-auth"

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 })
  }

  const rows = await db.select().from(books).orderBy(desc(books.createdAt))
  return NextResponse.json({ books: rows.map(toPublicBook) })
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const bookId = typeof body?.bookId === "string" ? body.bookId.trim() : ""
  const title = typeof body?.title === "string" ? body.title.trim() : ""
  const coverUrl = typeof body?.coverUrl === "string" ? body.coverUrl.trim() : ""
  const wordCount = Number(body?.wordCount)
  const tags = Array.isArray(body?.tags)
    ? body.tags
        .filter((t: unknown): t is string => typeof t === "string")
        .map((t: string) => t.trim())
        .filter(Boolean)
    : []

  if (!bookId || !title || !Number.isInteger(wordCount) || wordCount < 0) {
    return NextResponse.json(
      { error: "请填写有效的标题、Book ID 和单词数量" },
      { status: 400 }
    )
  }

  const [existing] = await db
    .select({ id: books.id })
    .from(books)
    .where(eq(books.bookId, bookId))
    .limit(1)

  if (existing) {
    return NextResponse.json({ error: "该 Book ID 已存在" }, { status: 409 })
  }

  const [book] = await db
    .insert(books)
    .values({
      bookId,
      title,
      coverUrl: coverUrl || null,
      wordCount,
      tags,
    })
    .returning()

  return NextResponse.json({ book: toPublicBook(book) }, { status: 201 })
}
