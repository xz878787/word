"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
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
  Badge,
} from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  BookOpen,
  Loader2,
} from "lucide-react"
import type { PublicBook } from "@/lib/book-serializer"

type BookForm = {
  bookId: string
  title: string
  coverUrl: string
  wordCount: number
  tagsText: string
}

const emptyForm: BookForm = {
  bookId: "",
  title: "",
  coverUrl: "",
  wordCount: 0,
  tagsText: "",
}

export default function BooksPage() {
  const [books, setBooks] = useState<PublicBook[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [editingBook, setEditingBook] = useState<PublicBook | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
  const [form, setForm] = useState<BookForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const fetchBooks = useCallback(async () => {
    try {
      const res = await fetch("/api/books", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setBooks(data.books)
      } else {
        toast.error("加载单词书失败")
      }
    } catch {
      toast.error("网络错误，加载失败")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.bookId.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setDialogMode("create")
    setEditingBook(null)
    setForm(emptyForm)
    setShowDialog(true)
  }

  const openEdit = (book: PublicBook) => {
    setDialogMode("edit")
    setEditingBook(book)
    setForm({
      bookId: book.bookId,
      title: book.title,
      coverUrl: book.coverUrl ?? "",
      wordCount: book.wordCount,
      tagsText: book.tags.join("、"),
    })
    setShowDialog(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.bookId.trim()) {
      toast.error("请填写标题和 Book ID")
      return
    }
    if (form.coverUrl.trim() && !/^https?:\/\//.test(form.coverUrl.trim())) {
      toast.error("封面 URL 需以 http:// 或 https:// 开头")
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        coverUrl: form.coverUrl.trim(),
        wordCount: form.wordCount,
        tags: form.tagsText
          .split(/[、,，;；\s]+/)
          .map((t) => t.trim())
          .filter(Boolean),
      }

      const res =
        dialogMode === "create"
          ? await fetch("/api/books", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...payload, bookId: form.bookId.trim() }),
            })
          : await fetch(`/api/books/${editingBook?.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error ?? "保存失败")
        return
      }

      if (dialogMode === "create") {
        setBooks((prev) => [data.book, ...prev])
        toast.success("单词书已创建")
      } else {
        setBooks((prev) =>
          prev.map((b) => (b.id === data.book.id ? data.book : b))
        )
        toast.success("单词书已更新")
      }
      setShowDialog(false)
    } catch {
      toast.error("网络错误，保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return
    setDeletingId(deleteConfirmId)
    try {
      const res = await fetch(`/api/books/${deleteConfirmId}`, {
        method: "DELETE",
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error ?? "删除失败")
        return
      }
      setBooks((prev) => prev.filter((b) => b.id !== deleteConfirmId))
      toast.success(
        data.deletedWords > 0
          ? `单词书已删除，同时删除 ${data.deletedWords} 个关联单词`
          : "单词书已删除"
      )
    } catch {
      toast.error("网络错误，删除失败")
    } finally {
      setDeletingId(null)
      setDeleteConfirmId(null)
    }
  }

  const deletingBook = books.find((b) => b.id === deleteConfirmId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">单词书管理</h1>
          <p className="text-muted-foreground">管理系统中的单词书籍</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          新增单词书
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">总书籍数</p>
                <p className="text-2xl font-bold">{books.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">总词量</p>
                <p className="text-2xl font-bold">
                  {books
                    .reduce((sum, b) => sum + b.wordCount, 0)
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">标签数</p>
                <p className="text-2xl font-bold">
                  {
                    new Set(books.flatMap((b) => b.tags)).size
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>单词书列表</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜索书名或 Book ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>封面</TableHead>
                  <TableHead>书名</TableHead>
                  <TableHead>词量</TableHead>
                  <TableHead>Book ID</TableHead>
                  <TableHead>标签</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : filteredBooks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBooks.map((book) => (
                    <TableRow key={book.id}>
                      <TableCell>
                        {book.coverUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="h-14 w-10 rounded object-cover ring-1 ring-border"
                          />
                        ) : (
                          <div className="flex h-14 w-10 items-center justify-center rounded bg-muted ring-1 ring-border">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{book.title}</TableCell>
                      <TableCell>{book.wordCount.toLocaleString()}</TableCell>
                      <TableCell>
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                          {book.bookId}
                        </code>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {book.tags.length === 0 ? (
                            <span className="text-muted-foreground">-</span>
                          ) : (
                            book.tags.map((tag) => (
                              <Badge key={tag} variant="secondary">
                                {tag}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(book.createdAt).toLocaleDateString("zh-CN")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(book)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirmId(book.id)}
                            disabled={deletingId === book.id}
                          >
                            {deletingId === book.id ? (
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

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "新增单词书" : "编辑单词书"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create"
                ? "创建新的单词书记录，Book ID 需与词书数据一致"
                : "修改单词书信息"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="例如：人教版小学英语三年级上册"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="wordCount">单词数量</Label>
                <Input
                  id="wordCount"
                  type="number"
                  min={0}
                  value={form.wordCount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, wordCount: parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bookId">Book ID</Label>
                <Input
                  id="bookId"
                  value={form.bookId}
                  disabled={dialogMode === "edit"}
                  onChange={(e) => setForm((f) => ({ ...f, bookId: e.target.value }))}
                  placeholder="例如：PEPXiaoXue3_1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="coverUrl">封面 URL</Label>
              <Input
                id="coverUrl"
                value={form.coverUrl}
                onChange={(e) => setForm((f) => ({ ...f, coverUrl: e.target.value }))}
                placeholder="https://example.com/cover.jpg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">标签</Label>
              <Input
                id="tags"
                value={form.tagsText}
                onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))}
                placeholder="用顿号、逗号或空格分隔，例如：小学、人教版、三年级"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : dialogMode === "create" ? (
                "创建"
              ) : (
                "保存"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              此操作不可撤销。删除「{deletingBook?.title}」将同时删除其关联的全部单词。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={!deleteConfirmId}
            >
              {deletingId ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  删除中...
                </>
              ) : (
                "确认删除"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
