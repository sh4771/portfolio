"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp } from "lucide-react"
import { cleanWish, HOLIDAY_END, NEW_YEAR, WISH_MAX, type Wish } from "@/lib/wishes"

const SAMPLES = ["Travel more", "Call mom every week", "Ship something I'm proud of", "Learn ceramics", "Be braver", "Read 24 books"]
const LOCAL_KEY = "vh-wishes-2027"
const COLORS = ["#8b7cf6", "#f2a65a", "#e889b5", "#6fb0e6", "#b9a6ff"]

type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string }

function until(now: number) {
  const ms = NEW_YEAR - now
  if (ms <= 0) return { done: true, short: "Happy 2027", full: "" }
  let s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400)
  s %= 86400
  const h = Math.floor(s / 3600)
  s %= 3600
  const m = Math.floor(s / 60)
  s %= 60
  return {
    done: false,
    short: d > 0 ? `${d}d to 2027` : `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
    full: `${d}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
  }
}

/**
 * Holiday version of the footer bubble: a search-style bar where visitors type a wish for
 * 2027 and send it up as a lantern. Lanterns rise from the bar into the empty space above
 * it and pop into a small firework. Other people's wishes drift up now and then.
 * Outside the holiday window it renders the normal speech bubble (`fallback`).
 */
export function WishBar({ fallback }: { fallback: React.ReactNode }) {
  const [on, setOn] = useState(false)
  const [text, setText] = useState("")
  const [hint, setHint] = useState("")
  const [shared, setShared] = useState(false)
  const [total, setTotal] = useState(0)
  const [clock, setClock] = useState(() => until(Date.now()))
  const sky = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const send = useRef<((t: string, mine?: boolean) => void) | null>(null)

  useEffect(() => setOn(Date.now() < HOLIDAY_END), [])

  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setClock(until(Date.now())), 1000)
    return () => clearInterval(id)
  }, [on])

  useEffect(() => {
    if (!on) return
    const root = sky.current!
    const canvas = cv.current!
    const g = canvas.getContext("2d")!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0
    let H = 0
    const fit = () => {
      W = root.clientWidth
      H = root.clientHeight
      canvas.width = Math.round(W * devicePixelRatio)
      canvas.height = Math.round(H * devicePixelRatio)
      g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(root)
    let inView = false
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { rootMargin: "100px" })
    io.observe(root)

    const sparks: Spark[] = []
    const lanterns: { el: HTMLDivElement; x: number; y: number; t: number; sway: number; top: number }[] = []
    const boom = (x: number, y: number) => {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)]
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI * 2
        const s = 0.6 + Math.random() * 2.2
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 60 + Math.random() * 25, c })
      }
    }
    const release = (t: string, mine = false) => {
      if (lanterns.length > 4) return
      const el = document.createElement("div")
      el.className = "pointer-events-none absolute w-[220px] text-center"
      el.innerHTML = `<i style="display:block;width:22px;height:28px;margin:0 auto 5px;border-radius:10px 10px 7px 7px;background:radial-gradient(circle at 50% 70%,#fff3c4,#ffb44d 60%,#e8763a);box-shadow:0 0 18px 5px rgba(255,170,80,.45)"></i><span style="font-size:12.5px;font-weight:${mine ? 600 : 500};color:${mine ? "#1f1b26" : "#3b3546"};white-space:nowrap;text-shadow:0 0 6px #f8f6fa,0 0 12px #f8f6fa,0 0 2px #fff"></span>`
      el.querySelector("span")!.textContent = t
      root.appendChild(el)
      lanterns.push({ el, x: mine ? Math.min(W - 110, Math.max(110, W * 0.3)) : Math.min(W - 110, Math.max(110, W * (0.15 + Math.random() * 0.7))), y: H - 10, t: 0, sway: Math.random() * 6, top: 26 + Math.random() * 30 })
    }
    send.current = release

    let raf = 0
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!inView && !lanterns.length && !sparks.length) return
      g.clearRect(0, 0, W, H)
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i]
        l.t++
        l.y -= reduce ? 0 : 0.55
        const x = l.x + Math.sin(l.t / 36 + l.sway) * 10
        l.el.style.transform = `translate(${(x - 110).toFixed(1)}px, ${(l.y - 34).toFixed(1)}px)`
        l.el.style.opacity = String(Math.min(1, l.t / 20))
        if (l.y < l.top || (reduce && l.t > 200)) {
          if (!reduce) boom(x, l.y - 18)
          l.el.remove()
          lanterns.splice(i, 1)
        }
      }
      for (const p of sparks) {
        p.vy += 0.03
        p.vx *= 0.985
        p.vy *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.life--
        g.globalAlpha = Math.max(0, p.life / 85)
        g.fillStyle = p.c
        g.fillRect(p.x, p.y, 2.2, 2.2)
      }
      g.globalAlpha = 1
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1)
    }
    raf = requestAnimationFrame(frame)

    let pool = [...SAMPLES]
    let k = 0
    const drift = setInterval(() => {
      if (inView && pool.length && document.visibilityState === "visible") release(pool[k++ % pool.length])
    }, 4200)
    fetch("/api/wishes")
      .then((r) => r.json())
      .then((d: { shared: boolean; total: number; wishes: Wish[] }) => {
        if (d.shared) {
          setShared(true)
          setTotal(d.total)
          if (d.wishes.length) pool = d.wishes.map((w) => w.t).sort(() => Math.random() - 0.5)
        } else {
          try {
            pool = [...JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]"), ...SAMPLES]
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
      send.current = null
    }
  }, [on])

  if (!on) return <>{fallback}</>

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = cleanWish(text)
    if (!t) {
      setHint(text.trim() ? "Try a different wish." : "Type a wish first.")
      return
    }
    setText("")
    send.current?.(t, true)
    if (shared) {
      const r = await fetch("/api/wishes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t }) }).catch(() => null)
      if (r?.ok) {
        setTotal((n) => n + 1)
        setHint("Sent up for everyone to see ✦")
      } else setHint(r?.status === 429 ? "One wish at a time. Try again in a few seconds." : "Sent up ✦")
    } else {
      try {
        const mine: string[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]")
        localStorage.setItem(LOCAL_KEY, JSON.stringify([t, ...mine].slice(0, 12)))
      } catch {}
      setHint("Sent up ✦")
    }
  }

  return (
    <div className="relative w-full max-w-[560px]">
      {/* the lanterns rise through the empty space above the bar */}
      <div ref={sky} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full h-[150px]">
        <canvas ref={cv} className="absolute inset-0 h-full w-full" />
      </div>
      <form
        onSubmit={submit}
        className="relative flex items-center gap-3 rounded-[22px] rounded-bl-md border border-border/60 bg-card py-2 pr-2 pl-5 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset] transition-colors focus-within:border-foreground/30"
      >
        <span aria-hidden className="h-6 w-5 flex-none rounded-[8px_8px_6px_6px] bg-[radial-gradient(circle_at_50%_70%,#fff3c4,#ffb44d_60%,#e8763a)] shadow-[0_0_12px_3px_rgba(255,170,80,0.45)]" />
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (hint) setHint("")
          }}
          maxLength={WISH_MAX}
          placeholder={clock.done ? "Make a wish for 2027…" : "Make a wish for 2027…"}
          aria-label="Make a wish for 2027"
          className="min-w-0 flex-1 bg-transparent py-3 text-[clamp(1.05rem,2vw,1.35rem)] font-medium tracking-tight outline-none placeholder:text-foreground/45"
        />
        <span className="hidden flex-none text-sm text-foreground/45 tabular-nums sm:inline" title={clock.full}>
          {clock.short}
        </span>
        <button
          aria-label="Send your wish up as a lantern"
          className="grid h-11 w-11 flex-none place-items-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </form>
      <p className="m-0 mt-2 min-h-5 pl-1 text-[13px] text-foreground/45" aria-live="polite">
        {hint || (shared && total ? `${total.toLocaleString()} lanterns sent up so far` : "Send it up as a lantern.")}
      </p>
    </div>
  )
}
