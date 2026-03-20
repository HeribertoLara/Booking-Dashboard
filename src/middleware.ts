import { NextRequest, NextResponse } from "next/server"

const PUBLIC_PATHS = ["/login"]
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  const accessCookie  = request.cookies.get("vimex_access")
  const refreshCookie = request.cookies.get("vimex_refresh")

  // Sin ninguna cookie — redirigir al login
  if (!accessCookie && !refreshCookie) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Access cookie presente — dejar pasar (el backend valida en cada llamada)
  if (accessCookie) {
    return NextResponse.next()
  }

  // Solo refresh presente — intentar renovar el access token
  try {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh/`, {
      credentials: "include",
      method: "POST",
      headers: { Cookie: request.headers.get("cookie") ?? "" },
    })

    if (!refreshRes.ok) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    // Propagar las nuevas cookies al response
    const response = NextResponse.next()
    refreshRes.headers.getSetCookie().forEach((cookie) => {
      response.headers.append("Set-Cookie", cookie)
    })
    return response
  } catch {
    return NextResponse.redirect(new URL("/login", request.url))
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
}
