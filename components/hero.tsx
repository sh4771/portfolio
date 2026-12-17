"use client"

import { useEffect, useRef } from "react"
import s from "./hero.module.css"

/* eslint-disable @next/next/no-img-element */

function MetaLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={s.link}>
      @{children}
    </a>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)

  // The gradient leans toward the cursor and drifts up as you scroll into the work.
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    let mx = 0
    let my = 0
    let cx = 0
    let cy = 0
    const tick = () => {
      cx += (mx - cx) * 0.06
      cy += (my - cy) * 0.06
      const sc = Math.min(window.scrollY / window.innerHeight, 1.2)
      el.style.setProperty("--mx", cx.toFixed(3))
      el.style.setProperty("--my", cy.toFixed(3))
      el.style.setProperty("--sc", sc.toFixed(3))
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      mx = e.clientX / window.innerWidth - 0.5
      my = e.clientY / window.innerHeight - 0.5
      kick()
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("scroll", kick, { passive: true })
    kick()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", kick)
    }
  }, [])

  return (
    <section ref={ref} className={s.hero}>
      <div className={s.sky} aria-hidden="true">
        <span className={`${s.blob} ${s.b1}`} />
        <span className={`${s.blob} ${s.b2}`} />
        <span className={`${s.blob} ${s.b3}`} />
        <span className={`${s.blob} ${s.b4}`} />
        <span className={s.grain} />
      </div>

      <div className={`site-col ${s.copy}`}>
        <h1 className={s.h1}>
          <span className={s.rise} style={{ "--i": 0 } as React.CSSProperties}>
            Hi, I&apos;m
          </span>{" "}
          <span className={s.face}>
            <img src="/images/about-photo.png" alt="Violet Hyun" />
            <i className={s.shine} aria-hidden="true" />
          </span>{" "}
          <span className={`${s.rise} ${s.name}`} style={{ "--i": 1 } as React.CSSProperties}>
            Violet Hyun
          </span>
        </h1>

        <p className={`${s.sub} ${s.rise}`} style={{ "--i": 2 } as React.CSSProperties}>
          I make complex information more approachable for everyone.
        </p>

        <p className={`${s.meta} ${s.rise}`} style={{ "--i": 3 } as React.CSSProperties}>
          <span>
            Now <MetaLink href="https://www.vendelux.com/">Vendelux</MetaLink>
          </span>
          <span aria-hidden="true" className={s.dot}>
            |
          </span>
          <span>
            Computational Design Practices{" "}
            <MetaLink href="https://www.arch.columbia.edu/programs/15-m-s-computational-design-practices">Columbia</MetaLink>
          </span>
        </p>
        <p className={`${s.meta} ${s.meta2} ${s.rise}`} style={{ "--i": 4 } as React.CSSProperties}>
          Based in New York
        </p>
      </div>
    </section>
  )
}
