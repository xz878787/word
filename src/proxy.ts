import { type NextRequest, NextResponse } from "next/server"

const PROTECTED_ROUTES = ["/books", "/admin-users"]
const AUTH_ROUTES = ["/signin", "/signup"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const authCookie = request.cookies.get("word_auth_token")

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )
  const isAuth = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )

  // Redirect root based on auth status
  if (pathname === "/") {
    if (authCookie) {
      return NextResponse.redirect(new URL("/books", request.url))
    }
    return NextResponse.redirect(new URL("/signin", request.url))
  }

  // Protected routes: redirect to signin if not authenticated
  if (isProtected && !authCookie) {
    return NextResponse.redirect(new URL("/signin", request.url))
  }

  // Auth routes: redirect to books if already authenticated
  if (isAuth && authCookie) {
    return NextResponse.redirect(new URL("/books", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/", "/signin", "/signup", "/books/:path*", "/admin-users/:path*"],
}