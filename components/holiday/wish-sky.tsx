"use client"

import { useEffect, useRef, useState } from "react"
import { cleanWish, HOLIDAY_END, NEW_YEAR, WISH_MAX, type Wish } from "@/lib/wishes"

const SAMPLES = ["Travel more", "Call mom every week", "Ship something I'm proud of", "Learn ceramics", "Be braver", "Read 24 books"]
const LOCAL_KEY = "vh-wishes-2027"
const COLORS = ["#8b7cf6", "#f2a65a", "#e889b5", "#6fb0e6", "#b9a6ff"]

type Lantern = { el: HTMLDivElement; x: number; y: number; t: number; sway: number; top: number }
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string }

function left(now: number) {
  let s = Math.max(0, Math.floor((NEW_YEAR - now) / 1000))
  const d = Math.floor(s / 86400)
  s %= 86400
  const h = Math.floor(s / 3600)
  s %= 3600
  const m = Math.floor(s / 60)
  s %= 60
  return { done: NEW_YEAR - now <= 0, text: `${d}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` }
}

/**
 * Footer night sky for the holidays: release a wish for 2027 and it floats up as a lantern,
 * then bursts into a firework. Wishes are shared across devices once the Blob store is
 * connected. At midnight New York time every lantern bursts. Hides itself after Jan 2.
 */
export function WishSky({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false)
  const [count, setCount] = useState(() => left(Date.now()))
  const [shared, setShared] = useState(false)
  const [total, setTotal] = useState(0)
  const [text, setText] = useState("")
  const [msg, setMsg] = useState("")
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<{ release: (t: string, mine?: boolean) => void; burstAll: () => void } | null>(null)

  useEffect(() => {
    setVisible(Date.now() < HOLIDAY_END)
  }, [])

  // countdown
  useEffect(() => {
    if (!visible) return
    let fired = left(Date.now()).done
    const id = setInterval(() => {
      const c = left(Date.now())
      setCount(c)
      if (c.done && !fired) {
        fired = true
        api.current?.burstAll()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [visible])

  // sky animation
  useEffect(() => {
    if (!visible) return
    const root = box.current!
    const cv = canvas.current!
    const g = cv.getContext("2d")!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0
    let H = 0
    const resize = () => {
      const r = root.getBoundingClientRect()
      W = r.width
      H = r.height
      cv.width = Math.round(W * devicePixelRatio)
      cv.height = Math.round(H * devicePixelRatio)
      g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(root)
    const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * 0.8, Math.random() * 1.3 + 0.3, Math.random() * 6])
    const lanterns: Lantern[] = []
    const sparks: Spark[] = []
    let inView = false
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { rootMargin: "120px" })
    io.observe(root)

    const boom = (x: number, y: number, big = false) => {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)]
      const n = big ? 100 : 64
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2
        const s = (big ? 1.5 : 1) * (0.8 + Math.random() * 3.2)
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 70 + Math.random() * 30, c })
      }
    }
    const release = (t: string, mine = false) => {
      if (lanterns.length > 8) return
      const el = document.createElement("div")
      el.className = "pointer-events-none absolute z-[1] w-[140px] text-center text-[11px] text-[#3b3546]"
      el.innerHTML = `<i style="display:block;width:26px;height:33px;margin:0 auto 5px;border-radius:12px 12px 8px 8px;background:radial-gradient(circle at 50% 70%,#fff3c4,#ffb44d 60%,#e8763a);box-shadow:0 0 22px 6px rgba(255,170,80,.45)"></i><span style="background:rgba(255,255,255,.85);border:1px solid ${mine ? "#8b7cf6" : "#e0d9e8"};padding:3px 9px;border-radius:999px;white-space:nowrap"></span>`
      el.querySelector("span")!.textContent = t
      root.appendChild(el)
      lanterns.push({ el, x: W * (0.06 + Math.random() * 0.88), y: H + 10, t: 0, sway: Math.random() * 6, top: 30 + Math.random() * H * 0.25 })
    }
    const burstAll = () => {
      lanterns.splice(0).forEach((l) => {
        boom(l.x, l.y, true)
        l.el.remove()
      })
      for (let i = 0; i < 6; i++) setTimeout(() => boom(W * (0.15 + Math.random() * 0.7), 40 + Math.random() * 140, true), i * 220)
    }
    api.current = { release, burstAll }

    let raf = 0
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (!inView) return
      g.clearRect(0, 0, W, H)
      for (const [sx, sy, r, p] of stars) {
        g.globalAlpha = (reduce ? 0.5 : 0.15 + 0.5 * Math.abs(Math.sin(t / 900 + p)))
        g.fillStyle = "#b5a8e6"
        g.beginPath()
        g.arc(sx * W, sy * H, r * 0.8, 0, 7)
        g.fill()
      }
      g.globalAlpha = 1
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i]
        l.t++
        l.y -= reduce ? 0 : 0.6
        const x = l.x + Math.sin(l.t / 40 + l.sway) * 14
        l.el.style.left = `${x - 60}px`
        l.el.style.top = `${l.y - 40}px`
        l.el.style.transform = `scale(${Math.max(0.6, 1 - (H - l.y) / H * 0.4).toFixed(3)})`
        if (l.y < l.top || (reduce && l.t > 240)) {
          if (!reduce) boom(x, l.y - 20)
          l.el.remove()
          lanterns.splice(i, 1)
        }
      }
      for (const p of sparks) {
        p.vy += 0.035
        p.vx *= 0.985
        p.vy *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.life--
        g.globalAlpha = Math.max(0, p.life / 100)
        g.fillStyle = p.c
        g.fillRect(p.x, p.y, 2.4, 2.4)
      }
      g.globalAlpha = 1
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1)
    }
    raf = requestAnimationFrame(frame)

    // other people's wishes drift up one at a time
    let pool: string[] = [...SAMPLES]
    let k = 0
    const drift = setInterval(() => {
      if (!inView || !pool.length) return
      if (left(Date.now()).done) {
        boom(W * (0.1 + Math.random() * 0.8), 40 + Math.random() * 150, Math.random() < 0.4)
        return
      }
      release(pool[k++ % pool.length])
    }, 2600)

    fetch("/api/wishes")
      .then((r) => r.json())
      .then((d: { shared: boolean; total: number; wishes: Wish[] }) => {
        if (d.shared) {
          setShared(true)
          setTotal(d.total)
          if (d.wishes.length) pool = d.wishes.map((w) => w.t).sort(() => Math.random() - 0.5)
        } else {
          try {
            const mine: string[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]")
            pool = [...mine, ...SAMPLES]
          } catch {}
        }
      })
      .catch(() => {})

    return () => {
      cancelAnimationFrame(raf)
      clearInterval(drift)
      ro.disconnect()
      io.disconnect()
      lanterns.forEach((l) => l.el.remove())
      api.current = null
    }
  }, [visible])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = cleanWish(text || "A good year")
    if (!t) {
      setMsg("Try a different wish.")
      return
    }
    setText("")
    setMsg("")
    if (count.done) api.current?.burstAll()
    else api.current?.release(t, true)
    if (shared) {
      const r = await fetch("/api/wishes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t }) }).catch(() => null)
      if (r?.ok) {
        setTotal((n) => n + 1)
        setMsg("Released. It's in the sky for everyone now.")
      } else setMsg(r?.status === 429 ? "One wish at a time. Try again in a few seconds." : "Released on your screen.")
    } else {
      try {
        const mine: string[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]")
        localStorage.setItem(LOCAL_KEY, JSON.stringify([t, ...mine].slice(0, 12)))
      } catch {}
      setMsg("Released.")
    }
  }

  return (
    <div ref={box} className="relative">
      {visible && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-x-[-50vw] top-[-40px] bottom-[-112px] bg-[linear-gradient(180deg,rgba(248,246,250,0)_0%,#f1ecfa_45%,#f6eaf2_100%)]" />
          <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
        </>
      )}
      <div className="relative z-[2] grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0">{children}</div>
        {visible && (
          <div className="min-w-0 rounded-3xl border border-border/60 bg-background/70 p-5 backdrop-blur-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <div>
                <p className="m-0 text-[13px] tracking-[0.1em] text-foreground/50 uppercase">{count.done ? "Happy New Year" : "Before you go"}</p>
                <p className="m-0 mt-1 text-xl font-semibold tracking-tight">{count.done ? "Happy 2027 ✦" : "Make a wish for 2027"}</p>
              </div>
              {!count.done && (
                <div className="sm:text-right">
                  <p className="m-0 text-lg leading-tight font-semibold tabular-nums">{count.text}</p>
                  <p className="m-0 text-xs text-foreground/50">until 2027 · NYC</p>
                </div>
              )}
            </div>
            <p className="m-0 mt-2 text-sm text-foreground/60">
              {count.done ? "Every wish turns into a firework now." : "It floats up with everyone else's, then bursts into a firework."}
            </p>
            <form onSubmit={submit} className="mt-4 flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={WISH_MAX}
                placeholder="My wish for 2027 is…"
                aria-label="Your wish for 2027"
                className="min-w-0 flex-1 rounded-full border border-border/70 bg-background px-4 py-2.5 text-[15px] outline-none placeholder:text-foreground/40 focus:border-foreground/40"
              />
              <button className="rounded-full bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-85">Release</button>
            </form>
            <p className="m-0 mt-2 min-h-5 text-[13px] text-foreground/50" aria-live="polite">
              {msg || (shared && total ? `${total.toLocaleString()} wishes released so far` : "")}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
