"use client"

import { useEffect, useRef } from "react"

/** Homepage hero visual: a tangled wool ball that unwinds into a flower. Plays on load. */
export function YarnFlower() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    let api: { solve: () => void; setProgress: (p: number) => void; resize: () => void; isOverKnot: (x: number, y: number) => boolean } | null = null
    let timer = 0
    let alive = true
    const onResize = () => api?.resize()
    const onMove = (e: PointerEvent) => { if (api?.isOverKnot(e.clientX, e.clientY)) api.solve() }
    import("@/lib/yarn-flower").then(({ createYarn }) => {
      if (!alive) return
      api = createYarn(el, {
        anchors: () => {
          const w = el.clientWidth, h = el.clientHeight
          return { kx: w / 2, ky: h / 2, fr: Math.min(112, w / 3.9, h / 4.1), narrow: w < 360 }
        },
      })
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (reduce) api.setProgress(1)
      else timer = window.setTimeout(() => api?.solve(), 1100)
      window.addEventListener("resize", onResize)
      el.addEventListener("pointermove", onMove)
    })
    return () => {
      alive = false
      clearTimeout(timer)
      window.removeEventListener("resize", onResize)
      el.removeEventListener("pointermove", onMove)
      el.querySelector("canvas")?.remove()
    }
  }, [])
  return <div ref={box} role="img" aria-label="A tangled ball of violet wool that unwinds into a simple flower" className="relative mx-auto h-[380px] w-full max-w-[360px] lg:h-[470px] lg:max-w-[440px]" />
}
