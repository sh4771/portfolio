import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { SITE_COOKIE, accessCodes, accessToken } from "@/lib/site-access"

/** Paths anyone can load: the lock screen, its sign-in route, and what link previews need. */
const OPEN = [/^\/locked(\/|$)/, /^\/api\/site-auth$/, /^\/(opengraph|twitter)-image/, /^\/(favicon|icon|apple-icon)/, /^\/robots\.txt$/]

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (OPEN.some((re) => re.test(pathname))) return NextResponse.next()

  // No password configured: leave the site open rather than locking everyone out.
  if (accessCodes().size === 0) return NextResponse.next()

  if (request.cookies.get(SITE_COOKIE)?.value === (await accessToken())) return NextResponse.next()

  if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, reason: "locked" }, { status: 401 })

  // Show the lock screen in place; after unlocking, the visitor lands on the page they asked for.
  const url = request.nextUrl.clone()
  url.pathname = "/locked"
  url.search = ""
  url.searchParams.set("from", pathname + search)
  return NextResponse.rewrite(url)
}

export const config = {
  // Everything except Next's own build files.
  matcher: ["/((?!_next/static|_next/image).*)"],
}
