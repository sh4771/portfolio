"use client"

import { useEffect, useRef, useState } from "react"
import { cleanWish, HOLIDAY_END, NEW_YEAR, WISH_MAX, type Wish } from "@/lib/wishes"

const SAMPLES = ["Travel more", "Call mom every week", "Ship something I'm proud of", "Learn ceramics", "Be braver", "Read 24 books"]
const LOCAL_KEY = "vh-wishes-2027"
const COLORS = ["#cfc8ff", "#ffd36e", "#ffb4d2", "#a9ecff", "#ffffff"]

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
export function WishSky() {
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
    const stars = Array.from({ length: 110 }, () => [Math.random(), Math.random() * 0.8, Math.random() * 1.3 + 0.3, Math.random() * 6])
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
      if (lanterns.length > 14) return
      const el = document.createElement("div")
      el.className = "pointer-events-none absolute z-[1] w-[120px] text-center text-[11px] text-white"
      el.innerHTML = `<i style="display:block;width:26px;height:33px;margin:0 auto 5px;border-radius:12px 12px 8px 8px;background:radial-gradient(circle at 50% 70%,#fff3c4,#ffb44d 60%,#e8763a);box-shadow:0 0 24px 7px rgba(255,190,90,.5)"></i><span style="background:rgba(0,0,0,.28);padding:3px 8px;border-radius:999px;white-space:nowrap;${mine ? "outline:1px solid rgba(255,255,255,.6)" : ""}"></span>`
      el.querySelector("span")!.textContent = t
      root.appendChild(el)
      lanterns.push({ el, x: W * (0.08 + Math.random() * 0.84), y: H - 20, t: 0, sway: Math.random() * 6, top: 24 + Math.random() * 70 })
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
        g.globalAlpha = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + p))
        g.fillStyle = "#fff"
        g.beginPath()
        g.arc(sx * W, sy * H, r, 0, 7)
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
        g.fillRect(p.x, p.y, 2, 2)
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

  if (!visible) return null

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
    <div
      ref={box}
      className="relative mb-16 h-[420px] overflow-hidden rounded-[28px] bg-[linear-gradient(#141126,#2a2350_55%,#5a4a96)] text-white sm:h-[380px]"
      aria-label="Make a wish for 2027"
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
      <div className="relative z-[2] flex h-full flex-col justify-between gap-6 p-6 sm:p-9">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="m-0 text-[13px] tracking-[0.12em] text-white/60 uppercase">{count.done ? "Happy New Year" : "Before you go"}</p>
            <p className="m-0 mt-2 text-[clamp(1.6rem,3vw,2.3rem)] leading-tight font-semibold tracking-tight">
              {count.done ? "Happy 2027 ✦" : "Make a wish for 2027"}
            </p>
            <p className="m-0 mt-2 max-w-[38ch] text-[15px] text-[#cfc8ff]">
              {count.done ? "Every wish turns into a firework now." : "Your wish floats up with everyone else's, then bursts into a firework."}
            </p>
          </div>
          {!count.done && (
            <div className="sm:text-right">
              <p className="m-0 text-[clamp(1.8rem,4vw,3rem)] leading-none font-semibold tracking-tight tabular-nums">{count.text}</p>
              <p className="m-0 mt-2 text-[13px] text-white/60">until 2027 in New York</p>
            </div>
          )}
        </div>
        <div>
          <form onSubmit={submit} className="flex max-w-[460px] gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={WISH_MAX}
              placeholder="My wish for 2027 is…"
              aria-label="Your wish for 2027"
              className="min-w-0 flex-1 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-[15px] text-white placeholder:text-white/55 outline-none focus:border-white/60"
            />
            <button className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#1f1b26] transition-opacity hover:opacity-90">Release</button>
          </form>
          <p className="m-0 mt-3 min-h-5 text-[13px] text-white/60" aria-live="polite">
            {msg || (shared && total ? `${total.toLocaleString()} wishes released so far` : "")}
          </p>
        </div>
      </div>
    </div>
  )
}
