import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifyTokenEdge } from "@/lib/auth-edge"

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value
  const { pathname } = request.nextUrl

  // Public routes that don't require authentication
  const publicRoutes = ["/", "/login", "/register"]
  const isPublicRoute = publicRoutes.includes(pathname)

  const adminRoutes = ["/admin"]
  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route))

  // If user is not authenticated and trying to access protected route
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // If user is authenticated and trying to access auth pages
  // (Removed to always show login/register)
  // if (token && (pathname === "/login" || pathname === "/register")) {
  //   const decoded = await verifyTokenEdge(token)
  //   if (decoded) {
  //     return NextResponse.redirect(new URL("/dashboard", request.url))
  //   }
  // }

  if (isAdminRoute && token) {
    const decoded = await verifyTokenEdge(token)
    if (!decoded) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
    // Note: Role verification happens in the admin page component
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
