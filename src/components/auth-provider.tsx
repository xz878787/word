"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"

import {
  type AdminUser,
  loadCurrentUser,
  signin as doSignin,
  signout as doSignout,
  signup as doSignup,
} from "@/lib/auth"

interface AuthContextType {
  user: AdminUser | null
  loading: boolean
  isSystemAdmin: boolean
  signin: (email: string, password: string) => Promise<AdminUser>
  signup: (name: string, email: string, password: string) => Promise<AdminUser>
  logout: () => Promise<void>
  refresh: () => Promise<AdminUser | null>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const refresh = useCallback(async () => {
    const nextUser = await loadCurrentUser()
    setUser(nextUser)
    return nextUser
  }, [])

  useEffect(() => {
    let active = true

    loadCurrentUser()
      .then((nextUser) => {
        if (active) setUser(nextUser)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const signin = useCallback(async (email: string, password: string) => {
    const nextUser = await doSignin(email, password)
    setUser(nextUser)
    return nextUser
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const nextUser = await doSignup(name, email, password)
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await doSignout()
    } finally {
      setUser(null)
      router.replace("/signin")
      router.refresh()
    }
  }, [router])

  const value = useMemo(
    () => ({
      user,
      loading,
      isSystemAdmin: user?.role === "system_admin",
      signin,
      signup,
      logout,
      refresh,
    }),
    [user, loading, signin, signup, logout, refresh]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
