import type { books } from "@/db/schema"

export type PublicBook = {
  id: string
  bookId: string
  title: string
  coverUrl: string | null
  wordCount: number
  tags: string[]
  createdAt: string
}

export function toPublicBook(book: typeof books.$inferSelect): PublicBook {
  return {
    id: book.id,
    bookId: book.bookId,
    title: book.title,
    coverUrl: book.coverUrl,
    wordCount: book.wordCount,
    tags: book.tags,
    createdAt: book.createdAt.toISOString(),
  }
}
