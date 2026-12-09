"use client"

import { useRef } from "react"
import { cn } from "@/lib/utils"
import { FIELDS } from "@/components/work-picker"

/** Look of each packet, in FIELDS order. */
const LOOKS: { name: string; petal: string; center: string; petals: number }[] = [
  { name: "Everything", petal: "#d9a6dd", center: "#f7dc6f", petals: 8 },
  { name: "B2B / SaaS", petal: "#7ea6e0", center: "#f7dc6f", petals: 5 },
  { name: "Spatial / XR", petal: "#9ad0c2", center: "#4a0e4e", petals: 6 },
  { name: "AI", petal: "#f2b5c9", center: "#4a0e4e", petals: 5 },
  { name: "Fintech", petal: "#f3c969", center: "#2f7a4a", petals: 6 },
  { name: "Health / access", petal: "#f4a38c", center: "#f7dc6f", petals: 8 },
  { name: "Consumer mobile", petal: "#e98bb6", center: "#f7dc6f", petals: 5 },
  { name: "Maps / data viz", petal: "#8fc98f", center: "#4a0e4e", petals: 6 },
  { name: "Hardware / IoT", petal: "#b9a3e3", center: "#f7dc6f", petals: 8 },
]

function Flower({ petal, center, petals }: { petal: string; center: string; petals: number }) {
  return (
    <svg viewBox="-30 -30 60 78" className="h-full w-full" aria-hidden>
      <path d="M0 6 C1 20 -2 32 0 46" stroke="#5f8f55" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M0 30 C7 24 13 25 15 28 C10 33 5 33 0 30Z" fill="#8fbf7f" />
      <path d="M0 37 C-7 31 -13 32 -15 35 C-10 40 -5 40 0 37Z" fill="#8fbf7f" />
      {Array.from({ length: petals }).map((_, i) => (
        <ellipse key={i} cx="0" cy="-11" rx="6.5" ry="11" fill={petal} transform={`rotate(${(360 / petals) * i})`} />
      ))}
      <circle r="6.5" fill={center} />
    </svg>
  )
}

/** Burst a few seeds out of the packet's opening and let them fall toward the work below. */
function spill(from: HTMLElement, color: string) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const r = from.getBoundingClientRect()
  const x0 = r.left + r.width / 2
  const y0 = r.top + 14
  for (let i = 0; i < 9; i++) {
    const s = document.createElement("span")
    const size = 5 + Math.random() * 3
    s.style.cssText = `position:fixed;left:${x0}px;top:${y0}px;width:${size}px;height:${size * 1.35}px;border-radius:50%;background:${i % 3 ? "#7a5a3c" : color};pointer-events:none;z-index:60`
    document.body.appendChild(s)
    const dx = (Math.random() - 0.5) * 160
    const up = 40 + Math.random() * 50
    const fall = 140 + Math.random() * 90
    s.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% - ${up}px)) rotate(${dx}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${fall}px)) rotate(${dx * 2}deg)`, opacity: 0 },
      ],
      { duration: 750 + Math.random() * 250, delay: 120 + i * 18, easing: "cubic-bezier(.25,.6,.4,1)", fill: "backwards" },
    ).onfinish = () => s.remove()
  }
}

/** "What do you want to see?" A row of seed packets; one tap opens a packet and grows that field's work. */
export function SeedPackets({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  return (
    <div>
      <p className="text-lg font-medium tracking-tight text-foreground sm:text-xl">What do you want to see?</p>
      <div className="-mx-6 mt-4 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 pt-8 pb-3 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label="Pick a type of work">
        {FIELDS.map((f, i) => {
          const look = LOOKS[i]
          const on = i === value
          return (
            <button
              key={f.label}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={i === 0 ? "Everything" : f.label}
              onClick={() => {
                if (on) return
                const el = refs.current[i]
                if (el) spill(el, look.petal)
                onChange(i)
              }}
              className={cn(
                "group relative h-[124px] w-[96px] shrink-0 snap-start rounded-[10px_10px_8px_8px] border-[1.5px] border-[#1c1a16]/80 bg-[#f4ead6] text-left transition-transform duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] dark:border-white/50 dark:bg-[#2b2620]",
                on ? "-translate-y-2 shadow-[0_14px_24px_-14px_rgba(74,14,78,.6)]" : "hover:-translate-y-1 hover:-rotate-2",
              )}
            >
              {/* Tear strip: flies off when the packet opens */}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-[-1.5px] top-[-1.5px] h-4 rounded-t-[10px] border-[1.5px] border-b-0 border-[#1c1a16]/80 bg-[#e8dcc3] transition-all duration-500 ease-[cubic-bezier(.5,-0.4,.6,1)] dark:border-white/50 dark:bg-[#3a3329]",
                  on && "pointer-events-none -translate-y-7 translate-x-3 rotate-[14deg] opacity-0",
                )}
                style={{ backgroundImage: "repeating-linear-gradient(90deg,transparent 0 5px,rgba(0,0,0,.07) 5px 6px)" }}
              />
              <span aria-hidden className="absolute inset-x-0 top-4 border-t-[1.5px] border-dashed border-[#1c1a16]/50 dark:border-white/40" />
              {/* Sprout peeks out of an open packet */}
              <span
                aria-hidden
                className={cn(
                  "absolute top-0 left-1/2 h-8 w-8 -translate-x-1/2 origin-bottom transition-all delay-200 duration-500 ease-[cubic-bezier(.3,1.6,.5,1)]",
                  on ? "-translate-y-[26px] scale-100 opacity-100" : "translate-y-0 scale-0 opacity-0",
                )}
              >
                <svg viewBox="0 0 32 32" className="h-full w-full">
                  <path d="M16 32 V14" stroke="#5f8f55" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M16 18 C16 10 22 6 28 7 C28 14 22 18 16 18Z" fill="#8fbf7f" />
                  <path d="M16 22 C16 15 10 11 4 12 C4 19 10 22 16 22Z" fill="#a9cf98" />
                </svg>
              </span>
              <span className="absolute inset-x-2 top-6 h-[58px]">
                <Flower {...look} />
              </span>
              <span className="absolute inset-x-2 bottom-2 text-[11.5px] leading-tight font-bold text-[#1c1a16] dark:text-white">{look.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
