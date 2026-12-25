"use client"

import { useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import { cleanWish, HOLIDAY_END, NEW_YEAR, WISH_MAX, type Wish } from "@/lib/wishes"

const SAMPLES = ["Travel more", "Call mom every week", "Ship something I'm proud of", "Learn ceramics", "Be braver", "Read 24 books"]
const LOCAL_KEY = "vh-wishes-2027"
const COLORS = ["#8b7cf6", "#b9a6ff", "#d8c8f6", "#f1b9d6", "#f6cf9a"]

/** Sky lantern: warm paper tapering to an open base, with a small flame inside. */
const LANTERN = `<svg width="38" height="50" viewBox="0 0 30 40" style="display:block;margin:0 auto 4px;overflow:visible;filter:drop-shadow(0 0 9px rgba(255,170,80,.7)) drop-shadow(0 0 22px rgba(255,190,120,.35))"><defs><linearGradient id="sl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe7b0"/><stop offset=".55" stop-color="#ffbe6e"/><stop offset="1" stop-color="#f08d4c"/></linearGradient><radialGradient id="sg" cx=".5" cy=".85" r=".6"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe3a6" stop-opacity=".5"/><stop offset="1" stop-color="#ffe3a6" stop-opacity="0"/></radialGradient></defs><path d="M5 5Q15 0 25 5L22.5 31Q15 33.5 7.5 31Z" fill="url(#sl)"/><path d="M5 5Q15 0 25 5L22.5 31Q15 33.5 7.5 31Z" fill="url(#sg)"/><g fill="none" stroke="#c9682f" stroke-opacity=".28" stroke-width=".7"><path d="M11 3.2L11.6 32.4"/><path d="M15 2.4V33"/><path d="M19 3.2L18.4 32.4"/></g><path d="M5 5Q15 0 25 5" fill="none" stroke="#fff4d6" stroke-width=".9" stroke-opacity=".8"/><ellipse cx="15" cy="31.6" rx="7.6" ry="1.5" fill="#a5532a"/><ellipse cx="15" cy="31.3" rx="6.4" ry="1" fill="#ffd98a"/><path d="M15 26.5Q17.2 29.4 15 31.2Q12.8 29.4 15 26.5Z" fill="#fff3c0"/><ellipse cx="9" cy="12" rx="1.3" ry="5" fill="#fff" opacity=".35" transform="rotate(-6 9 12)"/></svg>`

type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string }

/** Lantern sky engine shared by the holiday footer. */
function useWishSky(on: boolean) {
  const sky = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const send = useRef<((t: string, mine?: boolean) => void) | null>(null)
  const [shared, setShared] = useState(false)
  const [total, setTotal] = useState(0)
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
      el.innerHTML = `${LANTERN}<span style="font-size:12.5px;font-weight:${mine ? 600 : 500};color:${mine ? "#1f1b26" : "#3b3546"};white-space:nowrap;text-shadow:0 0 6px #f8f6fa,0 0 12px #f8f6fa,0 0 2px #fff"></span>`
      el.querySelector("span")!.textContent = t
      root.appendChild(el)
      const pick = () => Math.min(W - 110, Math.max(110, W * (0.15 + Math.random() * 0.7)))
      let x = mine ? Math.min(W - 110, Math.max(110, W * 0.3)) : pick()
      for (let k = 0; !mine && k < 8 && lanterns.some((o) => Math.abs(o.x - x) < 170 && o.y > H - 140); k++) x = pick()
      lanterns.push({ el, x, y: H - 10, t: 0, sway: Math.random() * 6, top: 26 + Math.random() * 30 })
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
  return { sky, cv, send, shared, total, setTotal }
}

/** Glossy lavender puffy star that floats gently. */
function Blob({ className, size, delay = 0 }: { className: string; size: number; delay?: number }) {
  const id = useId().replace(/:/g, "")
  const P = "12.00,4.40 14.59,9.04 19.80,10.07 16.18,13.96 16.82,19.23 12.00,17.00 7.18,19.23 7.82,13.96 4.20,10.07 9.41,9.04"
  return (
    <span aria-hidden className={`holiday-star ${className}`} style={{ width: size, height: size, animationDelay: `${delay}s` }}>
      <svg viewBox="0 0 24 24" width={size} height={size} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}b`} cx=".36" cy=".3" r=".8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".2" stopColor="#efe8fc" />
            <stop offset=".55" stopColor="#c9bbf3" />
            <stop offset=".9" stopColor="#9a88e4" />
            <stop offset="1" stopColor="#8b7cf6" />
          </radialGradient>
          <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#8b7cf6" floodOpacity=".25" />
          </filter>
        </defs>
        <g filter={`url(#${id}s)`}>
          <polygon points={P} fill={`url(#${id}b)`} stroke={`url(#${id}b)`} strokeWidth="4.4" strokeLinejoin="round" />
          <ellipse cx="9.4" cy="8.4" rx="1.8" ry="1" fill="#fff" opacity=".9" transform="rotate(-30 9.4 8.4)" />
        </g>
      </svg>
    </span>
  )
}

/**
 * Holiday footer: a big faded countdown (or "2027") with one wish bar under it. Wishes rise
 * as lanterns through the big number and pop into small fireworks. Below a hairline sits the
 * usual sign-off. After Jan 2 it renders the normal footer (`fallback`).
 */
export function HolidayFooter({ fallback, wrap, mode: initial = "year" }: { fallback: React.ReactNode; wrap: string; mode?: "countdown" | "year" }) {
  const [on, setOn] = useState(false)
  const [mode, setMode] = useState(initial)
  const [text, setText] = useState("")
  const [hint, setHint] = useState("")
  const [now, setNow] = useState(() => Date.now())
  const { sky, cv, send, shared, total, setTotal } = useWishSky(on)

  useEffect(() => {
    setOn(Date.now() < HOLIDAY_END)
    if (new URLSearchParams(location.search).get("footer") === "countdown") setMode("countdown")
  }, [])
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [on])

  if (!on) return <>{fallback}</>

  const ms = Math.max(0, NEW_YEAR - now)
  const done = ms <= 0
  let s = Math.floor(ms / 1000)
  const parts = [Math.floor(s / 86400), Math.floor((s %= 86400) / 3600), Math.floor((s %= 3600) / 60), s % 60]
  const units = ["days", "hrs", "min", "sec"]
  const pad = (n: number) => String(n).padStart(2, "0")
  const showYear = mode === "year" || done

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = cleanWish(text)
    if (!t) {
      setHint(text.trim() ? "Try a different wish." : "")
      return
    }
    setText("")
    send.current?.(t, true)
    if (shared) {
      const r = await fetch("/api/wishes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t }) }).catch(() => null)
      if (r?.ok) setTotal((n) => n + 1)
      setHint(r?.status === 429 ? "One wish at a time." : "Sent up ✦")
    } else {
      try {
        const mine: string[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]")
        localStorage.setItem(LOCAL_KEY, JSON.stringify([t, ...mine].slice(0, 12)))
      } catch {}
      setHint("Sent up ✦")
    }
  }

  return (
    <footer data-site-footer className="border-t border-border/60 bg-background text-foreground">
      <div className={`${wrap} pt-14 pb-28`}>
        <div className="relative flex flex-col items-center">
          {/* big faded number */}
          <div className="relative select-none" aria-label={showYear ? "2027" : `${parts[0]} days ${parts[1]} hours ${parts[2]} minutes until 2027`}>
            {showYear ? (
              <p className="m-0 text-[clamp(5.5rem,14vw,10rem)] leading-[0.9] font-light tracking-[-0.05em] text-[#e5e0ed]">2027</p>
            ) : (
              <div className="flex items-start gap-[clamp(0.35rem,1.6vw,1.25rem)] text-[#e5e0ed]">
                {parts.map((n, i) => (
                  <div key={units[i]} className="flex items-start gap-[clamp(0.35rem,1.6vw,1.25rem)]">
                    <div className="text-center">
                      <p className="m-0 text-[clamp(2.75rem,8vw,6rem)] leading-[0.9] font-light tracking-[-0.04em] tabular-nums">{pad(n)}</p>
                      <p className="m-0 mt-1 text-[10px] tracking-[0.2em] text-foreground/40 uppercase">{units[i]}</p>
                    </div>
                    {i < 3 && <p className="m-0 text-[clamp(2.4rem,7vw,5.25rem)] leading-[0.9] font-light">:</p>}
                  </div>
                ))}
              </div>
            )}
            <Blob size={46} delay={0} className="absolute -top-3 -left-5 sm:-left-14" />
            <Blob size={22} delay={-3} className="absolute -top-5 right-0 sm:-right-4" />
            <Blob size={58} delay={-6} className="absolute top-[40%] -right-7 sm:-right-20" />
            <Blob size={18} delay={-1.5} className="absolute bottom-1 -left-1 hidden sm:-left-6 sm:block" />
          </div>

          {/* wish bar; lanterns rise from here */}
          <div className="relative mt-6 w-full max-w-[380px]">
            <div ref={sky} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full h-[220px] sm:inset-x-[-120px]">
              <canvas ref={cv} className="absolute inset-0 h-full w-full" />
            </div>
            <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-border bg-white/80 py-1.5 pr-1.5 pl-5 transition-colors focus-within:border-foreground/30">
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  if (hint) setHint("")
                }}
                maxLength={WISH_MAX}
                placeholder={done ? "One wish for the new year…" : "One wish before midnight…"}
                aria-label="Make a wish for 2027"
                className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-foreground/45"
              />
              <button aria-label="Send your wish up as a lantern" className="grid h-9 w-9 flex-none place-items-center rounded-full text-foreground/70 transition-colors hover:bg-card hover:text-foreground">
                <ArrowUp className="h-[18px] w-[18px]" />
              </button>
            </form>
            <p className="m-0 mt-2 min-h-5 text-center text-xs text-foreground/45" aria-live="polite">
              {hint || (shared && total ? `${total.toLocaleString()} lanterns sent up` : "")}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="block h-14 w-14 flex-none overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#f6efff,#e2d3f3_70%)]">
              <Image src="/images/mini-violet/head.webp" alt="Mini Violet" width={56} height={56} className="h-full w-full object-cover" />
            </span>
            <div>
              <p className="m-0 text-base font-medium">Making complicated things feel simple.</p>
              <p className="m-0 mt-0.5 text-sm text-foreground/55">Especially with good people ♡</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm font-medium">
            <a href="mailto:violethyun@nyu.edu" className="inline-flex items-center gap-1 hover:opacity-70">
              Say hi <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href="https://www.linkedin.com/in/violet-hyun/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:opacity-70">
              LinkedIn <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
        <p className="m-0 mt-6 text-center text-xs text-foreground/45">violethyun@nyu.edu · © Violet Hyun 2026</p>
      </div>
    </footer>
  )
}
