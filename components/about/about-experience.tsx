"use client"

import { useCallback, useEffect, useRef, useState } from "react"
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
    sub: "How and where I grew up",
    o: "child",
    alt: "Violet as a child with paint on her cheek",
    tint: "linear-gradient(18deg,rgba(64,120,214,.75),rgba(232,92,80,.55) 70%,rgba(255,205,170,.4))",
    h: "I grew up as an artist, fascinated by how something I created could make another person feel.",
    body: (
      <p>
        I was Global Miss Chunhyang, a title from one of Korea&apos;s representative beauty pageants, and I performed on violin on that stage.
        Representing Korea made me want to carry its culture into my work.
      </p>
    ),
    pics: [
      ["child.jpg", "Violet as a child at a school sports day"],
      ["violin.jpg", "Violet backstage with her violin"],
      ["artwork.jpg", "Violet with her glowing flower dome at Louvre Abu Dhabi"],
    ],
  },
  community: {
    t: "Community",
    sub: "Columbia, NYU, and sports with friends",
    o: "friends",
    alt: "Friends in ski goggles",
    tint: "linear-gradient(40deg,rgba(230,70,50,.6),rgba(80,150,200,.55) 50%,rgba(170,220,245,.6))",
    h: "I learn the most from the people around me.",
    body: (
      <ul>
        <li><b>Columbia University, GSAPP</b>M.S. Computational Design Practices, HCI</li>
        <li><b>NYU, Tisch School of the Arts</b>B.F.A. Interactive Media Arts, CS minor</li>
        <li><b>Design and Engineering Club, NYU</b>I founded it and grew it to 50+ members</li>
        <li><b>Women in Computing, NYU</b>Workshops that helped place 30+ women in roles</li>
        <li><b>Sports with friends</b>Golf, volleyball, the gym, and running</li>
      </ul>
    ),
    pics: [
      ["club.jpg", "Launch poster for the Design and Engineering Club"],
      ["friends.jpg", "Friends in ski goggles"],
      ["golf.jpg", "Violet playing golf"],
      ["gym.jpg", "Friends working out at the gym"],
    ],
  },
  food: {
    t: "Food",
    sub: "Top 1% on Beli, and still hungry",
    o: "food",
    alt: "Homemade cake, fig pizza and pasta",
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
      ["food.jpg", "Homemade cake, fig pizza and pasta"],
      ["f-banchan.jpg", "Korean side dishes around spicy pork"],
      ["f-khaosoi.jpg", "Curry noodle soup"],
      ["f-picnic.jpg", "Sushi box in the park"],
      ["f-gyoza.jpg", "Tray of dumplings"],
      ["f-katsu.jpg", "Pork katsu"],
      ["f-grill.jpg", "Meat on a tabletop grill"],
      ["f-crabrice.jpg", "Fried rice in a yellow bowl"],
      ["f-pastry.jpg", "Pastry case at a bakery"],
    ],
  },
}
type Key = keyof typeof ORBS
const KEYS = Object.keys(ORBS) as Key[]

const JOBS: [string, string, string, string][] = [
  ["Mar 2026 to now", "Vendelux", "Product design", "Replaced a 30-minute CRM export with filtering that takes under 1 minute. Launched an event platform from 0 to 1 that grew engagement 1.8x."],
  ["Nov 2025 to Jan 2026", "Stealth startup", "Lead designer, AI scheduling app", "Shipped 200+ screens from concept to launch on a 4-person team, and took the MVP out in 2 weeks."],
  ["May 2025 to Mar 2026", "Columbia Robotics and Rehabilitation Lab", "Web designer and graduate researcher", "Designed a wearable for spinal cord injury patients with 3 gesture-based controls, and shipped the lab site for 4 audiences."],
  ["Aug 2023 to Jan 2024", "Chloé (Richemont)", "Merchandising assistant", ""],
  ["Jul to Sep 2023", "Miss K Cosmetics", "Product designer", ""],
  ["Jun to Sep 2022", "K Museum of Contemporary Art", "Creative intern", ""],
]

function Chip({ src, alt, d }: { src: string; alt: string; d: string }) {
  return (
    <span className={s.chip} style={{ "--d": d } as React.CSSProperties}>
      <img src={src} alt={alt} />
    </span>
  )
}

function Words() {
  return (
    <section id="intro" className={`${s.section} ${s.words}`}>
      <h1>
        I&apos;m a product designer who makes complex information simple. As the sole product designer at Vendelux,{" "}
        <Chip src={`${IMG}/c-vendelux.jpg`} alt="Vendelux filters, with job titles selected" d=".3s" /> I owned the end-to-end design of{" "}
        <b>5+</b> shipped product initiatives, transforming a <b>30-minute</b> manual export workflow into a filtering experience that takes{" "}
        <b>under a minute</b>. By recognizing audience targeting as a recurring customer need, I designed and launched a reusable targeting system{" "}
        <Chip src="/images/vendelux/thumbs/segments.jpg" alt="Vendelux Segments library" d=".8s" /> that saw <b>746%</b> growth in weekly
        Segment activity following launch. Before this, I designed a robotic wearable{" "}
        <Chip src={`${IMG}/c-wearable.jpg`} alt="Blue wearable arm device on a mannequin" d="1.3s" /> for people with spinal cord injuries at{" "}
        Columbia Robotics and <span className={s.nb}>Rehab Lab.</span>
      </h1>
      <a className={s.down} href="#vision" aria-label="Scroll to My Vision">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </a>
    </section>
  )
}

function Vision() {
  const [focus, setFocus] = useState<Key | null>(null)
  const [shown, setShown] = useState(false)
  const [now, setNow] = useState<Key>("home")
  const [open, setOpen] = useState(false)
  const orbsRef = useRef<HTMLDivElement>(null)
  const fullRef = useRef<HTMLDivElement>(null)
  const orbBtns = useRef<Partial<Record<Key, HTMLButtonElement | null>>>({})
  const from = useRef<HTMLElement | null>(null)
  const shutRef = useRef<HTMLButtonElement>(null)

  // Grow the orbs in when they scroll into view, then light up Home.
  useEffect(() => {
    const el = orbsRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setShown(true)
          setTimeout(() => setFocus((f) => f ?? "home"), 1200)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // On touch screens, light up whichever orb sits in the middle of the screen.
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setFocus((e.target as HTMLElement).dataset.k as Key)),
      { rootMargin: "-40% 0px -40% 0px" },
    )
    orbsRef.current?.querySelectorAll("[data-k]").forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  const circle = useCallback((k: Key, big: boolean) => {
    const r = orbBtns.current[k]?.getBoundingClientRect()
    if (!r) return "circle(0 at 50% 50%)"
    return `circle(${big ? Math.hypot(window.innerWidth, window.innerHeight) : r.width / 2}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`
  }, [])

  const openOrb = (k: Key) => {
    const full = fullRef.current
    if (!full) return
    from.current = document.activeElement as HTMLElement
    setNow(k)
    setFocus(k)
    full.style.transition = "none"
    full.style.clipPath = circle(k, false)
    void full.offsetWidth
    full.style.transition = ""
    full.scrollTop = 0
    setOpen(true)
    requestAnimationFrame(() => {
      full.style.clipPath = circle(k, true)
      shutRef.current?.focus({ preventScroll: true })
    })
    document.documentElement.style.overflow = "hidden"
  }

  const shut = useCallback(() => {
    const full = fullRef.current
    if (!full) return
    if (!open) return
    full.style.clipPath = circle(now, false)
    document.documentElement.style.overflow = ""
    from.current?.focus({ preventScroll: true })
    setOpen(false)
  }, [circle, now, open])

  const step = useCallback(
    (d: number) => {
      const k = KEYS[(KEYS.indexOf(now) + d + KEYS.length) % KEYS.length]
      setNow(k)
      setFocus(k)
      if (fullRef.current) fullRef.current.scrollTop = 0
    },
    [now],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === "Escape") shut()
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, shut, step])

  useEffect(() => () => void (document.documentElement.style.overflow = ""), [])

  const o = ORBS[now]
  return (
    <>
      <section id="vision" className={`${s.section} ${s.vision}`}>
        <h2 className={s.h2}>My Vision</h2>
        <div ref={orbsRef} className={`${s.orbs} ${shown ? "" : s.wait}`}>
          {KEYS.map((k) => {
            const it = ORBS[k]
            return (
              <div key={k} data-k={k} className={`${s.item} ${focus === k ? s.on : ""}`}>
                <button
                  ref={(b) => {
                    orbBtns.current[k] = b
                  }}
                  className={s.orb}
                  aria-label={`Open ${it.t}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(k)}
                  onFocus={() => setFocus(k)}
                  onClick={() => openOrb(k)}
                >
                  <img className={s.sharp} src={`${IMG}/o-${it.o}.jpg`} alt={it.alt} />
                  <span className={s.haze} style={{ "--tint": it.tint } as React.CSSProperties}>
                    <img src={`${IMG}/b-${it.o}.jpg`} alt="" />
                    <i />
                  </span>
                  <span className={s.rim} />
                </button>
                <h3>{it.t}</h3>
                <p>{it.sub}</p>
              </div>
            )
          })}
        </div>
      </section>

      <div
        ref={fullRef}
        className={`${s.full} ${open ? s.isOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={`More about Violet: ${o.t}`}
        inert={!open}
      >
        <div className={s.bg}>
          <img src={`${IMG}/b-${o.o}.jpg`} alt="" />
          <i style={{ "--tint": o.tint } as React.CSSProperties} />
        </div>
        <div className={s.in}>
          <div className={s.txt}>
            <p>{o.t}</p>
            <h2>{o.h}</h2>
            {o.body}
          </div>
          <div className={`${s.pics} ${s[`p-${now}`]}`}>
            {o.pics.map(([src, alt]) => (
              <img key={src} src={`${IMG}/${src}`} alt={alt} />
            ))}
          </div>
        </div>
        <button ref={shutRef} className={`${s.ctl} ${s.shut}`} aria-label="Close" onClick={shut}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <button className={`${s.ctl} ${s.prev}`} aria-label="Previous" onClick={() => step(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button className={`${s.ctl} ${s.next}`} aria-label="Next" onClick={() => step(1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </>
  )
}

function Experience() {
  return (
    <section id="experience" className={`${s.section} ${s.experience}`}>
      <div className={s.head}>
        <h2 className={s.h2}>My Experience</h2>
        <a className={s.get} href={RESUME_PDF} download aria-label="Download my resume" title="Download my resume">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
          </svg>
        </a>
      </div>
      <div>
        {JOBS.map(([when, co, role, d]) => (
          <article key={co} className={s.row}>
            <time>{when}</time>
            <div>
              <h3>{co}</h3>
              <span>{role}</span>
            </div>
            <p>{d}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function AboutExperience() {
  return (
    <div className={s.page}>
      <Words />
      <Vision />
      <Experience />
    </div>
  )
}
