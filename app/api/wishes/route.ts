import { NextResponse } from "next/server"
import { get, list, put } from "@vercel/blob"
import { cleanWish, HOLIDAY_END, WISHES_PREFIX, type Wish } from "@/lib/wishes"

/**
 * Shared 2027 wishes. Each wish is one tiny JSON file in the site's Vercel Blob store,
 * the same store the garden uses. Until a store is connected, GET answers shared: false
 * and the footer sky keeps wishes in the visitor's own browser.
 */
const ready = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

async function save(path: string, body: string) {
  try {
    return await put(path, body, { access: "private", contentType: "application/json", addRandomSuffix: false })
  } catch {
    return await put(path, body, { access: "public", contentType: "application/json", addRandomSuffix: false })
  }
}

async function read(b: { pathname: string; url: string }) {
  try {
    const res = await get(b.pathname, { access: "private" })
    if (res && res.statusCode === 200) return await new Response(res.stream).text()
  } catch {}
  const r = await fetch(b.url, { cache: "no-store" })
  return r.ok ? await r.text() : null
}

export async function GET() {
  if (!ready()) return NextResponse.json({ shared: false, total: 0, wishes: [] })
  try {
    const page = await list({ prefix: WISHES_PREFIX, limit: 1000 })
    const newest = page.blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1)).slice(0, 60)
    const wishes = (
      await Promise.all(
        newest.map(async (b) => {
          try {
            const text = await read(b)
            const t = text ? cleanWish(JSON.parse(text).t) : null
            return t ? ({ t, at: b.pathname.slice(WISHES_PREFIX.length, WISHES_PREFIX.length + 24) } as Wish) : null
          } catch {
            return null
          }
        }),
      )
    ).filter((w): w is Wish => !!w)
    // A short CDN cache keeps listing calls well inside the free Blob allowance.
    return NextResponse.json(
      { shared: true, total: page.blobs.length, wishes },
      { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=120" } },
    )
  } catch (err) {
    console.error("[wishes] read failed", err)
    return NextResponse.json({ shared: false, total: 0, wishes: [] })
  }
}

const recent = new Map<string, number>()

export async function POST(request: Request) {
  if (!ready()) return NextResponse.json({ error: "Shared wishes aren't connected yet." }, { status: 503 })
  if (Date.now() > HOLIDAY_END) return NextResponse.json({ error: "Wishes are closed." }, { status: 410 })
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon"
  const last = recent.get(ip) ?? 0
  if (Date.now() - last < 8000) return NextResponse.json({ error: "One wish at a time." }, { status: 429 })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
  const t = cleanWish((body as { t?: unknown })?.t)
  if (!t) return NextResponse.json({ error: "Try a different wish." }, { status: 422 })
  recent.set(ip, Date.now())
  const at = new Date().toISOString()
  const id = Math.random().toString(36).slice(2, 8)
  try {
    await save(`${WISHES_PREFIX}${at}-${id}.json`, JSON.stringify({ t }))
    return NextResponse.json({ ok: true, wish: { t, at } })
  } catch (err) {
    console.error("[wishes] save failed", err)
    return NextResponse.json({ error: "Couldn't save right now." }, { status: 500 })
  }
}
