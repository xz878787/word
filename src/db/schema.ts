import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

export const adminRole = pgEnum("admin_role", ["system_admin", "admin"])

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: adminRole("role").notNull().default("system_admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: text("token_hash").notNull().unique(),
  adminUserId: uuid("admin_user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export type WordContent = {
  wordHead: string
  wordId: string
  content?: {
    sentence?: {
      sentences: Array<{
        sContent?: string
        sCn?: string
        sContent_eng?: string
        sSpeech?: string
      }>
    }
    phonetics?: {
      phonetic?: string
    }
    trans?: Array<{ tranCn: string; pos?: string }>
    usphone?: string
    ukphone?: string
    phrase?: { phrases: Array<{ pContent: string; pCn: string }> }
    relWord?: { rels: Array<{ pos: string; words: Array<{ hwd: string; tran: string }> }> }
    syno?: { synos: Array<{ pos: string; tran: string; hwds: Array<{ w: string }> }> }
    remMethod?: { val: string }
  }
}

export const books = pgTable("books", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookId: text("book_id").notNull().unique(),
  title: text("title").notNull(),
  coverUrl: text("cover_url"),
  wordCount: integer("word_count").notNull().default(0),
  tags: text("tags").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const words = pgTable("words", {
  id: uuid("id").primaryKey().defaultRandom(),
  wordRank: integer("word_rank").notNull(),
  headWord: text("head_word").notNull(),
  bookId: text("book_id")
    .notNull()
    .references(() => books.bookId, { onDelete: "cascade" }),
  content: jsonb("content").$type<WordContent>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})
