"use client"

export interface AdminUser {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

const USERS_KEY = "word_admin_users"
const CURRENT_USER_KEY = "word_current_user"
const AUTH_COOKIE = "word_auth_token"

function getUsers(): AdminUser[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(USERS_KEY)
  return data ? JSON.parse(data) : []
}

function saveUsers(users: AdminUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getCurrentUser(): AdminUser | null {
  if (typeof window === "undefined") return null
  const data = localStorage.getItem(CURRENT_USER_KEY)
  return data ? JSON.parse(data) : null
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}

export async function signup(
  name: string,
  email: string,
  password: string
): Promise<AdminUser> {
  const users = getUsers()

  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("该邮箱已被注册")
  }

  const newUser: AdminUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    createdAt: new Date().toISOString(),
  }

  users.push(newUser)
  saveUsers(users)

  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser))
  document.cookie = `${AUTH_COOKIE}=${newUser.id}; path=/; max-age=86400`

  return newUser
}

export async function signin(
  email: string,
  password: string
): Promise<AdminUser> {
  const users = getUsers()

  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  )

  if (!user) {
    throw new Error("邮箱或密码错误")
  }

  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  document.cookie = `${AUTH_COOKIE}=${user.id}; path=/; max-age=86400`

  return user
}

export function signout() {
  localStorage.removeItem(CURRENT_USER_KEY)
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0`
}

export function getAllUsers(): AdminUser[] {
  return getUsers()
}

export function deleteUser(id: string) {
  const users = getUsers().filter((u) => u.id !== id)
  saveUsers(users)
}

export function updateUser(id: string, updates: Partial<Pick<AdminUser, "name" | "email" | "password">>) {
  const users = getUsers()
  const idx = users.findIndex((u) => u.id === id)
  if (idx === -1) throw new Error("用户不存在")
  users[idx] = { ...users[idx], ...updates }
  saveUsers(users)

  const current = getCurrentUser()
  if (current && current.id === id) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(users[idx]))
  }
}
