import { NextResponse } from "next/server"
import { after } from "next/server"
import { saveVisit, visitFromRequest } from "@/lib/visit-log"
import { SITE_COOKIE, accessCodes, accessToken } from "@/lib/site-access"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const submitted = typeof body.password === "string" ? body.password.trim() : ""
  const page = typeof body.from === "string" ? body.from : null

  const codes = accessCodes()
  if (codes.size === 0) {
    return NextResponse.json({ ok: false, reason: "not_configured" }, { status: 500 })
  }

  const label = codes.get(submitted) ?? null
  const visit = visitFromRequest(request, !!label, label, page)
  after(() => saveVisit(visit))

  if (!label) {
    return NextResponse.json({ ok: false, reason: "wrong_password" }, { status: 401 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SITE_COOKIE, await accessToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
  })
  return response
}
