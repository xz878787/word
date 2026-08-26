"use client"

import { useState } from "react"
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
  DialogTrigger,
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

interface Book {
  id: string
  title: string
  author: string
  wordCount: number
  level: "入门" | "初级" | "中级" | "高级"
  description: string
  createdAt: string
}

const initialBooks: Book[] = [
  {
    id: "1",
    title: "Oxford 3000",
    author: "Oxford University Press",
    wordCount: 3000,
    level: "中级",
    description: "牛津核心词汇 3000，英语学习者必备",
    createdAt: "2026-01-15T00:00:00Z",
  },
  {
    id: "2",
    title: "Cambridge Dictionary",
    author: "Cambridge University Press",
    wordCount: 50000,
    level: "高级",
    description: "剑桥高阶英语词典",
    createdAt: "2026-02-01T00:00:00Z",
  },
  {
    id: "3",
    title: "Basic English Words",
    author: "Longman",
    wordCount: 1500,
    level: "入门",
    description: "朗文基础英语词汇",
    createdAt: "2026-03-10T00:00:00Z",
  },
]

const levelColors: Record<Book["level"], string> = {
  入门: "bg-green-100 text-green-800",
  初级: "bg-blue-100 text-blue-800",
  中级: "bg-amber-100 text-amber-800",
  高级: "bg-red-100 text-red-800",
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>(initialBooks)
  const [search, setSearch] = useState("")
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
  const [form, setForm] = useState({
    title: "",
    author: "",
    wordCount: 0,
    level: "入门" as Book["level"],
    description: "",
  })
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setDialogMode("create")
    setEditingBook(null)
    setForm({ title: "", author: "", wordCount: 0, level: "入门", description: "" })
    setShowDialog(true)
  }

  const openEdit = (book: Book) => {
    setDialogMode("edit")
    setEditingBook(book)
    setForm({
      title: book.title,
      author: book.author,
      wordCount: book.wordCount,
      level: book.level,
      description: book.description,
    })
    setShowDialog(true)
  }

  const handleSave = () => {
    if (!form.title || !form.author) {
      toast.error("请填写完整信息")
      return
    }

    if (dialogMode === "create") {
      const newBook: Book = {
        id: crypto.randomUUID(),
        ...form,
        createdAt: new Date().toISOString(),
      }
      setBooks((prev) => [newBook, ...prev])
      toast.success("单词书已创建")
    } else if (editingBook) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === editingBook.id ? { ...b, ...form } : b
        )
      )
      toast.success("单词书已更新")
    }
    setShowDialog(false)
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return
    setDeletingId(deleteConfirmId)
    await new Promise((r) => setTimeout(r, 500))
    setBooks((prev) => prev.filter((b) => b.id !== deleteConfirmId))
    setDeletingId(null)
    setDeleteConfirmId(null)
    toast.success("单词书已删除")
  }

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
      <div className="grid gap-4 md:grid-cols-4">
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
                <p className="text-sm text-muted-foreground">入门级</p>
                <p className="text-2xl font-bold">
                  {books.filter((b) => b.level === "入门").length}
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
                <p className="text-sm text-muted-foreground">中级</p>
                <p className="text-2xl font-bold">
                  {books.filter((b) => b.level === "中级").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-red-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">高级</p>
                <p className="text-2xl font-bold">
                  {books.filter((b) => b.level === "高级").length}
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
                placeholder="搜索书籍..."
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
                  <TableHead>书名</TableHead>
                  <TableHead>作者</TableHead>
                  <TableHead>词量</TableHead>
                  <TableHead>等级</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBooks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBooks.map((book) => (
                    <TableRow key={book.id}>
                      <TableCell className="font-medium">{book.title}</TableCell>
                      <TableCell>{book.author}</TableCell>
                      <TableCell>{book.wordCount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={levelColors[book.level]}>
                          {book.level}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {book.description}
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
              {dialogMode === "create" ? "创建新的单词书记录" : "修改单词书信息"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">书名</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="请输入书名"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="author">作者</Label>
              <Input
                id="author"
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                placeholder="请输入作者"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="wordCount">词量</Label>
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
                <Label htmlFor="level">等级</Label>
                <select
                  id="level"
                  value={form.level}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      level: e.target.value as Book["level"],
                    }))
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="入门">入门</option>
                  <option value="初级">初级</option>
                  <option value="中级">中级</option>
                  <option value="高级">高级</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <textarea
                id="description"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="请输入描述"
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>
              {dialogMode === "create" ? "创建" : "保存"}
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
              此操作不可撤销。删除后，该单词书将从系统中永久移除。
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
