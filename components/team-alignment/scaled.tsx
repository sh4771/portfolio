"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

type Pin = { n: string; x: number; y: number }

/**
 * Lays children out at a fixed design width and scales them to fit the column.
 * With `pins`, it places a numbered marker on every element marked data-pin="n"
 * (data-pin-at = tl | tr | l | r picks the anchor, default tl).
 */
export function Scaled({ width, children, pins = false }: { width: number; children: ReactNode; pins?: boolean }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [h, setH] = useState<number | undefined>(undefined)
  const [marks, setMarks] = useState<Pin[]>([])

  useLayoutEffect(() => {
    const o = outer.current
    const i = inner.current
    if (!o || !i) return
    const update = () => {
      const k = o.clientWidth / width
      setScale(k)
      setH(i.offsetHeight * k)
      if (!pins) return
      const base = i.getBoundingClientRect()
      const next: Pin[] = []
      i.querySelectorAll<HTMLElement>("[data-pin]").forEach((el) => {
        const r = el.getBoundingClientRect()
        const L = (r.left - base.left) / k
        const T = (r.top - base.top) / k
        const W = r.width / k
        const H = r.height / k
        const at = el.dataset.pinAt ?? "tl"
        const pos = at === "tr" ? [L + W, T] : at === "l" ? [L - 20, T + H / 2] : at === "r" ? [L + W + 20, T + H / 2] : [L, T]
        next.push({ n: el.dataset.pin!, x: Math.round(pos[0]), y: Math.round(pos[1]) })
      })
      setMarks(next)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(o)
    ro.observe(i)
    return () => ro.disconnect()
  }, [width, pins])

  return (
    <div ref={outer} style={{ width: "100%", height: h, position: "relative" }}>
      <div ref={inner} style={{ width, transform: `scale(${scale})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
        {children}
        {marks.map((m) => (
          <span
            key={m.n}
            aria-hidden
            style={{ left: m.x, top: m.y }}
            className="absolute z-10 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#2a2930] text-[13px] font-semibold text-white shadow-[0_0_0_4px_rgba(255,255,255,0.92),0_6px_16px_-4px_rgba(0,0,0,0.35)]"
          >
            {m.n}
          </span>
        ))}
      </div>
    </div>
  )
}
