"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"

import { AdminSidebar } from "@/components/admin-sidebar"
import { useAuth } from "@/components/auth-provider"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading, isSystemAdmin } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const cannotAccessAdminUsers = pathname.startsWith("/admin-users") && !isSystemAdmin

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace("/signin")
    } else if (cannotAccessAdminUsers) {
      router.replace("/books")
    }
  }, [user, loading, cannotAccessAdminUsers, router])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!user || cannotAccessAdminUsers) return null

  return (
    <div className="flex h-screen bg-muted/30">
      <AdminSidebar />
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  )
}
