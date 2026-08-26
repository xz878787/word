"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { type AdminUser, getCurrentUser, signout as doSignout } from "@/lib/auth"
import { useRouter } from "next/navigation"

interface AuthContextType {
  user: AdminUser | null
  loading: boolean
  logout: () => void
  refresh: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    setUser(getCurrentUser())
    setLoading(false)
  }, [])

  const logout = () => {
    doSignout()
    setUser(null)
    router.push("/signin")
  }

  const refresh = () => {
    setUser(getCurrentUser())
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
