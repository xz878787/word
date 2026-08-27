"use client"

export type AdminRole = "system_admin" | "admin"

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
  createdAt: string
}

export type UserUpdates = Pick<AdminUser, "name" | "email" | "role"> & {
  password?: string
}

let currentUser: AdminUser | null = null

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || "请求失败")
  return data
}

export function getCurrentUser() {
  return currentUser
}

export async function loadCurrentUser() {
  try {
    const data = await request<{ user: AdminUser }>("/api/auth/current-user")
    currentUser = data.user
  } catch {
    currentUser = null
  }
  return currentUser
}

export async function signup(name: string, email: string, password: string) {
  const data = await request<{ user: AdminUser }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  })
  currentUser = data.user
  return data.user
}

export async function signin(email: string, password: string) {
  const data = await request<{ user: AdminUser }>("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
  currentUser = data.user
  return data.user
}

export async function signout() {
  await request("/api/auth/signout", { method: "POST" })
  currentUser = null
}

export async function getAllUsers() {
  const data = await request<{ users: AdminUser[] }>("/api/admin-users")
  return data.users
}

export async function createUser(
  name: string,
  email: string,
  password: string,
  role: AdminRole
) {
  const data = await request<{ user: AdminUser }>("/api/admin-users", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role }),
  })
  return data.user
}

export async function deleteUser(id: string) {
  await request(`/api/admin-users/${id}`, { method: "DELETE" })
}

export async function updateUser(id: string, updates: UserUpdates) {
  const data = await request<{ user: AdminUser }>(`/api/admin-users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  })
  if (currentUser?.id === id) currentUser = data.user
  return data.user
}
