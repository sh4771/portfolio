"use client"

import { Fragment, useCallback, useEffect, useRef, useState } from "react"
import { RESUME_PDF } from "@/lib/resume"
import s from "./about.module.css"

/* eslint-disable @next/next/no-img-element */

const IMG = "/images/about"

type Orb = {
  t: string
  sub: string
  o: string
  alt: string
  tint: string
  h: string
  body: React.ReactNode
  pics: [string, string][]
}

const ORBS: Record<"home" | "community" | "food", Orb> = {
  home: {
    t: "Home",
    sub: "How I grew up",
    o: "child",
    alt: "Violet as a child with paint on her cheek",
    tint: "linear-gradient(18deg,rgba(64,120,214,.75),rgba(232,92,80,.55) 70%,rgba(255,205,170,.4))",
    h: "As a kid, my dream was to become an artist.",
    body: (
      <p>
        I spent my childhood drawing and painting. What I loved most was how something I made could make another person feel something.
        That feeling is still why I design.
      </p>
    ),
    pics: [["child.jpg", "Violet as a child with paint on her cheek"]],
  },
  community: {
    t: "Community",
    sub: "Teams, schools, and friends",
    o: "friends",
    alt: "Friends in ski goggles",
    tint: "linear-gradient(40deg,rgba(230,70,50,.6),rgba(80,150,200,.55) 50%,rgba(170,220,245,.6))",
    h: "I learn the most from the people around me.",
    body: (
      <ul>
        <li><b>Columbia Robotics and Rehabilitation Lab</b>Designing C.A.S.T. with engineers and clinicians</li>
        <li><b>Design and Engineering Club, NYU</b>I founded it and grew it to 50+ members</li>
        <li><b>Women in Computing, NYU</b>Workshops that helped place 30+ women in roles</li>
        <li><b>Columbia GSAPP and NYU Tisch</b>M.S. Computational Design Practices, B.F.A. Interactive Media Arts</li>
        <li><b>Sports with friends</b>Golf, volleyball, the gym, and running</li>
      </ul>
    ),
    pics: [
      ["lab-team.jpg", "Violet with the Columbia Robotics and Rehabilitation Lab team"],
      ["club.jpg", "Launch poster for the Design and Engineering Club Violet founded"],
      ["friends.jpg", "Friends in ski goggles"],
      ["golf.jpg", "Violet playing golf"],
      ["gym.jpg", "Friends working out at the gym"],
    ],
  },
  food: {
    t: "Food",
    sub: "Top 1% on Beli, and still hungry",
    o: "food",
    alt: "Korean barbecue on a charcoal grill",
    tint: "linear-gradient(60deg,rgba(236,92,52,.6),rgba(255,150,120,.5) 55%,rgba(150,180,90,.5))",
    h: "Food is my love language.",
    body: (
      <>
        <p>
          I&apos;m in the top 1% on Beli worldwide, and I built a{" "}
          <a href="https://editor.p5js.org/sh6363/full/mnrKWZok0" target="_blank" rel="noreferrer">restaurant bot</a> too.
        </p>
        <a className={s.beli} href="https://beliapp.co/" target="_blank" rel="noreferrer" aria-label="Top 1% worldwide on Beli">
          <img src={`${IMG}/beli-me.jpg`} alt="" />
          <img src={`${IMG}/beli-badge.png`} alt="" />
        </a>
      </>
    ),
    pics: [
      ["food-1.jpg", "Korean barbecue on a charcoal grill"],
      ["food-2.jpg", "Iced tea and a strawberry matcha latte"],
      ["food-3.jpg", "A dessert table with apple rose pastries"],
      ["food-4.jpg", "A tower of doughnuts at Voodoo Doughnut"],
      ["food-5.jpg", "Black sesame soft serve"],
      ["food-6.jpg", "Homemade pizzas and tteokbokki with friends"],
    ],
  },
}
type Key = keyof typeof ORBS
const KEYS = Object.keys(ORBS) as Key[]

/* Sticker-sheet circles, in % of the square stage: position and diameter. */
type Slot = { x: number; y: number; w: number; r: number; ar: string; z?: number; tape?: boolean }
const LAYOUT: Record<Key, Slot[]> = {
  home: [{ x: 12, y: 10, w: 76, r: 0, ar: "1 / 1" }],
  community: [
    { x: 2, y: 6, w: 52, r: 0, ar: "1 / 1" },
    { x: 56, y: 2, w: 34, r: 0, ar: "1 / 1" },
    { x: 58, y: 40, w: 40, r: 0, ar: "1 / 1" },
    { x: 6, y: 60, w: 32, r: 0, ar: "1 / 1" },
    { x: 36, y: 60, w: 28, r: 0, ar: "1 / 1" },
  ],
  food: [
    { x: 22, y: 20, w: 52, r: 0, ar: "1 / 1", z: 9 },
    { x: 2, y: 2, w: 28, r: 0, ar: "1 / 1" },
    { x: 62, y: 0, w: 30, r: 0, ar: "1 / 1" },
    { x: 74, y: 40, w: 26, r: 0, ar: "1 / 1" },
    { x: 2, y: 60, w: 30, r: 0, ar: "1 / 1" },
    { x: 50, y: 72, w: 28, r: 0, ar: "1 / 1" },
  ],
}

type Job = { when: string; co: string; role: string; about?: string; bullets: string[] }

/* From Violet's resume (Dec 2026). Numbers in **stars** render bold. */
const JOBS: Job[] = [
  {
    when: "Mar 2026 to now",
    co: "Vendelux",
    role: "Product Designer",
    about: "B2B platform that turns event attendee data into sales leads",
    bullets: [
      "Owned end-to-end delivery for Segments, a self-serve filtering product, analyzing customer usage data to prioritize fixes; replaced a manual CRM export-and-filter workflow (**~30 min**) with instant filtering (**under 1 min**), driving **50+** queries per segment on average across nearly **2,000** total queries.",
      "Improved ROI calculator accuracy and trust by testing **9** hypotheses with AI-assisted prototyping, correcting a **4.7%** ROI overstatement, increasing plan-field completeness from **5 to 6**, and eliminating conflicting metric counts (**2 → 0**).",
      "Created design system consistency across **4** product surfaces by building a reusable component system, and introduced a documentation workflow the team adopted.",
      "Ran **20+** interviews and testing sessions with **4** Forward Deployed Engineers, then designed Saved Presets, their top request, cutting campaign setup from **8 steps to 3**.",
    ],
  },
  {
    when: "May 2025 to Mar 2026",
    co: "Columbia Robotics and Rehabilitation Lab",
    role: "Web Designer & Graduate Researcher",
    bullets: [
      "Designed the interaction model and wearable interface for C.A.S.T., a rehabilitation device for SCI patients, defining **3** gesture-based control modes.",
      "Iterated on wearable prototypes, resolving **3** ergonomic fit issues through physical testing and interdisciplinary collaboration.",
      "Designed, developed, and launched the lab's website end to end, consolidating **4** distinct audience journeys into a unified content system.",
    ],
  },
  {
    when: "Aug 2023 to Jan 2024",
    co: "Chloé (Richemont)",
    role: "Merchandising Assistant",
    about: "Seoul, South Korea",
    bullets: [
      "Produced and presented the capsule collection book to Chloé's Headquarter Managing Director and executive team, covering A/W24 and S/S24 across all Chloé boutiques in Korea; supported BOH operations and visual merchandising for seasonal pop-up events.",
      "Generated daily sales analytics using SAP and BEx Web for regional offices; developed training materials for **100+** boutique managers nationwide to support collection sell-through performance.",
    ],
  },
  {
    when: "Jul to Sep 2023",
    co: "Miss K Cosmetics",
    role: "Product Designer",
    about: "Makeup made for Asian eyes",
    bullets: [
      "Designed **5+** products for a makeup line made specifically for Asian eyes, so people feel proud of the way they look.",
      "Managed the brand's website and user experience end to end.",
    ],
  },
  {
    when: "Jun to Sep 2022",
    co: "K Museum of Contemporary Art",
    role: "Creative Intern",
    about: "Seoul, South Korea",
    bullets: [
      "Produced **10+** daily video assets and animations using After Effects, Premiere Pro, Figma, and Canva for a cultural institution with **20K+** Instagram followers, achieving **3x** view growth in the first week and **1.2x** follower growth during tenure.",
      "Designed visual content aligned with exhibition programming and institutional brand identity, maintaining consistency across digital and physical touchpoints.",
    ],
  },
]

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}

function Chip({ src, alt, d, logo }: { src: string; alt: string; d: string; logo?: boolean }) {
  return (
    <span className={`${s.chip} ${logo ? s.logo : ""}`} style={{ "--d": d } as React.CSSProperties}>
      <img src={src} alt={alt} />
    </span>
  )
}

function Words() {
  return (
    <section id="intro" className={`${s.section} ${s.words}`}>
      <h1>
        I&apos;m a product designer who makes complex information simple. As the sole product designer at Vendelux{" "}
        <Chip src="/images/logos/vendelux.png" alt="Vendelux logo" d=".3s" logo />, I shipped <b className={s.num}>5+</b> products. I turned a{" "}
        <b className={s.num}>30-minute</b> export into filtering that takes <b className={s.num}>under 1 minute</b>, and launched a targeting
        system that grew weekly use <b className={s.num}>746%</b>. Before that, I designed a robotic wearable{" "}
        <Chip src="/images/cast.jpg" alt="C.A.S.T., a wearable on a wheelchair user" d=".9s" /> for people with spinal cord{" "}
        <span className={s.nb}>injuries at Columbia.</span>
      </h1>
      <a className={s.down} href="#vision" aria-label="Scroll to My Vision">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </a>
    </section>
  )
}

/* Orbs: tap one and it grows in place into a big window with its story; the others shrink beside it. */
function Vision({ onActive }: { onActive: (k: Key | null) => void }) {
  const [hover, setHover] = useState<Key | null>(null)
  const [active, setActive] = useState<Key | null>(null)
  const [shown, setShown] = useState(false)
  const orbsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = orbsRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setShown(true)
          setTimeout(() => setHover((f) => f ?? "home"), 1200)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Touch screens: light up whichever orb sits mid-screen (only while none is open).
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setHover((e.target as HTMLElement).dataset.k as Key)),
      { rootMargin: "-40% 0px -40% 0px" },
    )
    orbsRef.current?.querySelectorAll("[data-k]").forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // While an orb is growing, the bubbles slide under the cursor; ignore hovers until it settles.
  const lockUntil = useRef(0)
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeRef = useRef<Key | null>(null)
  activeRef.current = active
  useEffect(() => onActive(active), [active, onActive])

  const zoom = useCallback((k: Key, center = false) => {
    if (activeRef.current === k) return
    lockUntil.current = Date.now() + 850
    setActive(k)
    if (center) {
      setTimeout(() => {
        const el = orbsRef.current?.querySelector(`[data-k="${k}"]`)
        el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" })
      }, 520)
    }
  }, [])

  const hoverOpen = (k: Key) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => {
      if (Date.now() < lockUntil.current) return
      zoom(k)
    }, 160)
  }
  const hoverCancel = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
  }

  // Scrolling over the open circle moves to the next orb; past the last one, the page scrolls on.
  useEffect(() => {
    const el = orbsRef.current
    if (!el) return
    let acc = 0
    const onWheel = (e: WheelEvent) => {
      const k = activeRef.current
      if (!k) return
      const circle = (e.target as HTMLElement).closest(`.${s.active} .${s.stage}`)
      if (!circle) return
      const i = KEYS.indexOf(k)
      const dir = Math.sign(e.deltaY)
      const next = KEYS[i + dir]
      if (!next) {
        acc = 0
        return
      }
      e.preventDefault()
      if (Date.now() < lockUntil.current) return
      acc += e.deltaY
      if (Math.abs(acc) > 70) {
        acc = 0
        zoom(next)
      }
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [zoom])

  return (
    <section id="vision" data-depth className={`${s.section} ${s.vision}`}>
      <h2 className={s.h2}>My Vision</h2>
      <div ref={orbsRef} className={`${s.orbs} ${shown ? "" : s.wait} ${active ? s.zoomed : ""}`}>
        {KEYS.map((k, idx) => {
          const it = ORBS[k]
          const isActive = active === k
          const [main] = it.pics
          return (
            <div
              key={k}
              data-k={k}
              style={{ "--k": String(idx) } as React.CSSProperties}
              className={`${s.item} ${isActive ? s.active : ""} ${!active && hover === k ? s.on : ""}`}
            >
              <div className={s.stage}>
                <div className={s.orb}>
                  <img className={s.sharp} src={`${IMG}/o-${it.o}.jpg`} alt={it.alt} />
                  <span className={s.haze} style={{ "--tint": it.tint } as React.CSSProperties}>
                    <img src={`${IMG}/b-${it.o}.jpg`} alt="" />
                    <i />
                  </span>
                  <img className={s.photo} src={`${IMG}/${main[0]}`} alt={isActive ? main[1] : ""} loading="lazy" />
                  <span className={s.rim} />
                  {!isActive && (
                    <button
                      className={s.hit}
                      aria-label={`Open ${it.t}`}
                      aria-expanded={false}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return
                        setHover(k)
                        hoverOpen(k)
                      }}
                      onPointerLeave={hoverCancel}
                      onFocus={() => setHover(k)}
                      onClick={() => zoom(k, true)}
                    />
                  )}
                </div>
                {/* Open: the photos become a sheet of round stickers in the circle's place. */}
                <div className={s.collage} aria-hidden={!isActive}>
                  {it.pics.map(([src, alt], i) => {
                    const slot = LAYOUT[k][i]
                    if (!slot) return null
                    return (
                      <figure
                        key={src}
                        className={`${s.snap} ${slot.tape ? s.tape : ""}`}
                        style={
                          {
                            left: `${slot.x}%`,
                            top: `${slot.y}%`,
                            width: `${slot.w}%`,
                            "--r": `${slot.r}deg`,
                            "--i": String(i),
                            zIndex: slot.z ?? i + 1,
                          } as React.CSSProperties
                        }
                      >
                        <img src={`${IMG}/${src}`} alt={isActive ? alt : ""} loading="lazy" style={{ aspectRatio: slot.ar }} />
                      </figure>
                    )
                  })}
                </div>
              </div>
              <div className={s.txt} aria-hidden={!isActive} inert={!isActive}>
                <p className={s.kicker}>{it.t}</p>
                <h3>{it.h}</h3>
                {it.body}
              </div>
              <h3 className={s.label}>{it.t}</h3>
              <p className={s.labelSub}>{it.sub}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" data-depth className={`${s.section} ${s.experience}`}>
      <div className={s.head}>
        <h2 className={s.h2}>My Experience</h2>
        <a className={s.get} href={RESUME_PDF} download aria-label="Download my resume" title="Download my resume">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
          </svg>
        </a>
      </div>
      <div>
        {JOBS.map((j) => (
          <article key={j.co} data-rise className={s.row}>
            <time>{j.when}</time>
            <div>
              <h3>{j.co}</h3>
              <span>{j.role}</span>
              {j.about ? <span className={s.about}>{j.about}</span> : null}
            </div>
            {j.bullets.length ? (
              <ul className={s.bullets}>
                {j.bullets.map((b) => (
                  <li key={b}>
                    <Rich text={b} />
                  </li>
                ))}
              </ul>
            ) : (
              <span />
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

/* Scroll depth: the intro recedes as you leave it, and each section rises out of the page as it arrives. */
function useDepth(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    const run = () => {
      raf = 0
      const vh = window.innerHeight
      root.style.setProperty("--x", Math.min(Math.max(window.scrollY / vh, 0), 1).toFixed(3))
      root.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
        const r = el.getBoundingClientRect()
        const p = Math.min(Math.max((vh - r.top) / (vh * 0.85), 0), 1)
        el.style.setProperty("--p", p.toFixed(3))
      })
      root.querySelectorAll<HTMLElement>("[data-rise]").forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 0.9) el.dataset.in = ""
      })
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
    }
  }, [ref])
}

/* Page-wide color: plain at the top, a soft dusk on My Vision, then the open orb's own gradient. */
const MOODS: Record<"vision" | Key, string> = {
  vision: "linear-gradient(180deg, rgba(236,229,247,0) 0%, #ece5f7 18%, #e2d8f1 60%, #efe4ef 100%)",
  home: "linear-gradient(155deg, #26325e 0%, #4d3f72 40%, #8a5a78 75%, #c4836e 100%)",
  community: "linear-gradient(150deg, #5e2630 0%, #3b4c78 45%, #4f7ea6 80%, #8eb6d2 100%)",
  food: "linear-gradient(140deg, #3f1a20 0%, #5e3133 40%, #7d4d3e 72%, #8f7d55 100%)",
}

function useInVision() {
  const [inVision, setIn] = useState(false)
  useEffect(() => {
    const el = document.getElementById("vision")
    if (!el) return
    const io = new IntersectionObserver((es) => es.forEach((e) => setIn(e.isIntersecting)), { rootMargin: "-40% 0px -40% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return inVision
}

export function AboutExperience() {
  const ref = useRef<HTMLDivElement>(null)
  useDepth(ref)
  const [open, setOpen] = useState<Key | null>(null)
  const onActive = useCallback((k: Key | null) => setOpen(k), [])
  const inVision = useInVision()
  const mood: keyof typeof MOODS | null = inVision ? (open ?? "vision") : null
  return (
    <div ref={ref} className={s.page} data-tone={mood && mood !== "vision" ? "dark" : undefined}>
      <div className={s.mood} aria-hidden>
        {(Object.keys(MOODS) as (keyof typeof MOODS)[]).map((m) => (
          <span key={m} style={{ background: MOODS[m], opacity: mood === m ? 1 : 0 }} />
        ))}
      </div>
      <Words />
      <Vision onActive={onActive} />
      <Experience />
    </div>
  )
}
