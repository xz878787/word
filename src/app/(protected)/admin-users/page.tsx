"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, Pencil, Plus, Search, Shield, Trash2, Users } from "lucide-react"
import { toast } from "sonner"

import { useAuth } from "@/components/auth-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  createUser,
  deleteUser,
  getAllUsers,
  updateUser,
  type AdminRole,
  type AdminUser,
  type UserUpdates,
} from "@/lib/auth"

const roleLabels: Record<AdminRole, string> = {
  system_admin: "系统管理员",
  admin: "普通管理员",
}

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "admin" as AdminRole,
}

export default function AdminUsersPage() {
  const { user: currentUser, refresh } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const loadUsers = async () => {
    const nextUsers = await getAllUsers()
    setUsers(nextUsers)
  }

  useEffect(() => {
    let active = true

    getAllUsers()
      .then((nextUsers) => {
        if (active) setUsers(nextUsers)
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "加载失败")
      )
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return users
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword) ||
        roleLabels[user.role].includes(keyword)
    )
  }, [search, users])

  const openCreate = () => {
    setEditingUser(null)
    setForm(emptyForm)
    setShowDialog(true)
  }

  const openEdit = (user: AdminUser) => {
    setEditingUser(user)
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    })
    setShowDialog(true)
  }

  const handleSave = async () => {
    const name = form.name.trim()
    const email = form.email.trim()
    if (!name || !email) {
      toast.error("请填写姓名和邮箱")
      return
    }
    if ((!editingUser || form.password) && form.password.length < 6) {
      toast.error("密码至少需要 6 位")
      return
    }

    setSaving(true)
    try {
      if (editingUser) {
        const updates: UserUpdates = { name, email, role: form.role }
        if (form.password) updates.password = form.password
        await updateUser(editingUser.id, updates)
        if (editingUser.id === currentUser?.id) await refresh()
        toast.success("管理员已更新")
      } else {
        await createUser(name, email, form.password, form.role)
        toast.success("管理员已创建")
      }
      await loadUsers()
      setShowDialog(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return
    if (deleteConfirmId === currentUser?.id) {
      toast.error("不能删除当前登录用户")
      setDeleteConfirmId(null)
      return
    }

    setDeletingId(deleteConfirmId)
    try {
      await deleteUser(deleteConfirmId)
      await loadUsers()
      setDeleteConfirmId(null)
      toast.success("管理员已删除")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "删除失败")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">管理员管理</h1>
          <p className="text-muted-foreground">管理后台账户及访问角色</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          新增管理员
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">管理员总数</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600">
              <Shield className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">系统管理员</p>
              <p className="text-2xl font-bold">
                {users.filter((user) => user.role === "system_admin").length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">普通管理员</p>
              <p className="text-2xl font-bold">
                {users.filter((user) => user.role === "admin").length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>管理员列表</CardTitle>
          <div className="relative w-full sm:w-72">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索姓名、邮箱或角色"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>邮箱</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>注册时间</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      暂无匹配数据
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name}
                        {user.id === currentUser?.id && (
                          <span className="ml-2 text-xs text-muted-foreground">当前账号</span>
                        )}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="gap-1">
                          <Shield className="h-3 w-3" />
                          {roleLabels[user.role]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString("zh-CN")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(user)}
                            title="编辑"
                            aria-label={`编辑 ${user.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirmId(user.id)}
                            disabled={deletingId === user.id || user.id === currentUser?.id}
                            title={user.id === currentUser?.id ? "不能删除当前登录用户" : "删除"}
                            aria-label={`删除 ${user.name}`}
                          >
                            {deletingId === user.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-destructive" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={(open) => !saving && setShowDialog(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUser ? "编辑管理员" : "新增管理员"}</DialogTitle>
            <DialogDescription>
              {editingUser ? "修改账户信息、密码或访问角色" : "创建新的后台管理账户"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-name">姓名</Label>
              <Input
                id="admin-name"
                value={form.name}
                onChange={(event) => setForm((value) => ({ ...value, name: event.target.value }))}
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-email">邮箱</Label>
              <Input
                id="admin-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))}
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-role">角色</Label>
              <select
                id="admin-role"
                value={form.role}
                onChange={(event) =>
                  setForm((value) => ({ ...value, role: event.target.value as AdminRole }))
                }
                disabled={saving}
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="admin">普通管理员</option>
                <option value="system_admin">系统管理员</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">
                {editingUser ? "新密码（留空则不修改）" : "初始密码"}
              </Label>
              <Input
                id="admin-password"
                type="password"
                value={form.password}
                onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))}
                placeholder="至少 6 位字符"
                disabled={saving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} disabled={saving}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingUser ? "保存" : "创建"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={(open) => !open && !deletingId && setDeleteConfirmId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>删除后，该管理员账户将无法登录，此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)} disabled={!!deletingId}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={!!deletingId}>
              {deletingId && <Loader2 className="h-4 w-4 animate-spin" />}
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
