import Image from "next/image"
import { ArrowDown, Sparkles } from "lucide-react"

type Shot = { src: string; alt: string; w: number; h: number; label?: string }

const PRE_MAIN: Shot[] = [
  { src: "/images/passiton-condition-listing.png", alt: "Pre-AI condition screen with an orange confirm button", w: 417, h: 918 },
  { src: "/images/passiton-materials-chain.png", alt: "Pre-AI materials screen with health and earth callouts", w: 417, h: 918 },
]
const PRE_REST: Shot[] = [
  { src: "/images/passiton-releaf.png", alt: "Pre-AI garment page with carbon footprint chart", w: 423, h: 920 },
  { src: "/images/passiton-nextsteps.png", alt: "Pre-AI next steps screen", w: 416, h: 1024 },
  { src: "/images/passiton-profile.png", alt: "Pre-AI account screen", w: 410, h: 1024 },
  { src: "/images/passiton-scanner.png", alt: "Pre-AI tag scanner screen", w: 211, h: 1024 },
  { src: "/images/passiton-scanner-detail.png", alt: "Pre-AI material detail screen", w: 386, h: 1024 },
]
const NEW_MAIN: Shot[] = [
  { src: "/images/passiton-ai/condition.webp", alt: "Redesigned condition screen with a garment photo header", w: 480, h: 896, label: "Condition" },
  { src: "/images/passiton-ai/materials.webp", alt: "Redesigned materials screen with a fabric photo header", w: 476, h: 896, label: "Materials" },
]
const NEW_REST: Shot[] = [
  { src: "/images/passiton-ai/tshirt.webp", alt: "Redesigned garment page with carbon footprint and resell chart", w: 300, h: 732, label: "Garment" },
  { src: "/images/passiton-ai/journey.webp", alt: "Redesigned journey timeline: purchased, passed on, donated", w: 304, h: 732, label: "Journey" },
  { src: "/images/passiton-ai/account.webp", alt: "Redesigned account screen with points, impact, and achievements", w: 320, h: 732, label: "Account" },
]

function Phone({ s, className, crop }: { s: Shot; className: string; crop?: boolean }) {
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className={`overflow-hidden rounded-[1.4rem] bg-white shadow-[0_18px_40px_-18px_rgba(40,25,30,0.35)] ring-1 ring-black/5 ${crop ? "aspect-[9/19]" : ""} ${className}`}>
        <Image src={s.src} alt={s.alt} width={s.w} height={s.h} className={crop ? "h-full w-full object-cover object-top" : "h-auto w-full"} />
      </div>
      {s.label ? <figcaption className="text-xs text-foreground/50">{s.label}</figcaption> : null}
    </figure>
  )
}

/** Pre-AI course prototype on top, the AI-assisted redesign underneath. */
export default function HifiEvolution() {
  return (
    <div className="space-y-10">
      <div className="rounded-[28px] border border-foreground/10 bg-foreground/[0.03] p-6 md:p-10">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <span className="rounded-full bg-foreground/[0.07] px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-foreground/60">PRE-AI</span>
          <div>
            <h3 className="cs-h3">Initial screens</h3>
            <p className="mt-1 text-sm text-foreground/60">Early prototypes focused on core functionality and information structure.</p>
          </div>
        </div>
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_1px_minmax(0,1.6fr)]">
          <div className="grid grid-cols-2 gap-4">
            {PRE_MAIN.map((s) => (
              <Phone key={s.src} s={s} className="w-full" />
            ))}
          </div>
          <div aria-hidden className="hidden h-full bg-foreground/10 lg:block" />
          <div className="grid grid-cols-3 items-start gap-3 sm:grid-cols-5">
            {PRE_REST.map((s) => (
              <Phone key={s.src} s={s} className="w-full" crop />
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center text-foreground/40">
        <ArrowDown className="h-6 w-6" aria-hidden />
      </div>

      <div className="space-y-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground/[0.07] px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-foreground/60">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> AI REVISIT
          </span>
          <h3 className="cs-h2">Rebuilt with the new design system</h3>
          <p className="text-sm leading-relaxed text-foreground/60 text-pretty">
            I used AI as a creative partner to redesign the UI, raising the visual direction, type, and cohesion while keeping the core UX and
            information architecture from the first version.
          </p>
        </div>
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="grid grid-cols-2 gap-5">
            {NEW_MAIN.map((s) => (
              <Phone key={s.src} s={s} className="w-full" />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {NEW_REST.map((s) => (
              <Phone key={s.src} s={s} className="w-full" crop />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
