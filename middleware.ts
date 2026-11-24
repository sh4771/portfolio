import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { SITE_COOKIE, accessCodes, accessToken } from "@/lib/site-access"

/** Only the Vendelux case studies are locked; the rest of the portfolio stays public. */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // No password configured: leave the pages open rather than locking everyone out.
  if (accessCodes().size === 0) return NextResponse.next()

  if (request.cookies.get(SITE_COOKIE)?.value === (await accessToken())) return NextResponse.next()

  // Show the lock screen in place; after unlocking, the visitor lands on the tab they clicked.
  const url = request.nextUrl.clone()
  url.pathname = "/locked"
  url.search = ""
  url.searchParams.set("from", pathname + search)
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ["/work/vendelux", "/work/vendelux/:path*"],
}
