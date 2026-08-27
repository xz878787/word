import "server-only"

import { createHash, randomBytes } from "node:crypto"
import { and, eq, gt } from "drizzle-orm"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { adminSessions, adminUsers } from "@/db/schema"

export const SESSION_COOKIE = "word_auth_token"
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7

export type PublicAdminUser = {
  id: string
  name: string
  email: string
  role: "system_admin" | "admin"
  createdAt: string
}

export function toPublicAdminUser(user: typeof adminUsers.$inferSelect): PublicAdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function createSession(adminUserId: string) {
  const token = randomBytes(32).toString("base64url")
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)

  await db.insert(adminSessions).values({
    tokenHash: hashToken(token),
    adminUserId,
    expiresAt,
  })

  return { token, expiresAt }
}

export function setSessionCookie(response: NextResponse, token: string, expiresAt: Date) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_MAX_AGE,
  })
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

export async function deleteSession(token: string | undefined) {
  if (!token) return
  await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)))
}

export async function getSessionUser(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return null

  const [result] = await db
    .select({ user: adminUsers })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, hashToken(token)),
        gt(adminSessions.expiresAt, new Date())
      )
    )
    .limit(1)

  return result?.user ?? null
}

export async function requireSystemAdmin(request: NextRequest) {
  const user = await getSessionUser(request)
  if (!user || user.role !== "system_admin") return null
  return user
}
