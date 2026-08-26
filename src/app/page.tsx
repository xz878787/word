import { redirect } from "next/navigation"

export default function RootPage() {
  // Server-side redirect handled by middleware
  // This is a fallback - middleware handles the actual redirect
  redirect("/books")
}
