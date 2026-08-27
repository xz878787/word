import { count } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { adminUsers } from "@/db/schema"

export async function GET() {
  const [{ value }] = await db.select({ value: count() }).from(adminUsers)
  return NextResponse.json({ needsSetup: value === 0 })
}
