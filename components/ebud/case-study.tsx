import Image from "next/image"
import {
  ArrowRight,
  AudioLines,
  Bell,
  Box,
  Brain,
  Car,
  CircleAlert,
  Droplets,
  Ear,
  EarOff,
  Eye,
  HeartPulse,
  Headphones,
  PawPrint,
  Siren,
  Stethoscope,
  TrainFront,
  Volume2,
  Waves,
  Wind,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CaseHero } from "@/components/case-hero"
import { Section } from "@/components/vendelux/kit"

/** Mylar green from the prototype. */
const INK = "#169a46"
const TONE = "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
const card = "rounded-2xl border border-border/60 bg-card"
const lead = "max-w-[60ch] text-base text-foreground/75"

function Icon({ icon: I, className }: { icon: React.ElementType; className?: string }) {
  return (
    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", TONE, className)}>
      <I className="h-4 w-4" aria-hidden />
    </span>
  )
}

function Cite({ n }: { n: number }) {
  return (
    <a href={`#src-${n}`} className="align-super text-[10px] text-foreground/45 hover:text-foreground">
      [{n}]
    </a>
  )
}

/* ---------- 01 · The question ---------- */

function Tension() {
  return (
    <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
      <div className={cn(card, "flex flex-col gap-3 p-5")}>
        <Icon icon={Headphones} />
        <p className="cs-eyebrow">What I do</p>
        <p className="text-sm">Wear headphones almost all the time to block out the city.</p>
      </div>
      <div className="grid place-items-center text-2xl font-medium text-foreground/40" aria-hidden>
        vs
      </div>
      <div className={cn(card, "flex flex-col gap-3 p-5")}>
        <Icon icon={Siren} className="bg-red-500/10 text-red-700 dark:text-red-300" />
        <p className="cs-eyebrow">What I kept seeing</p>
        <p className="text-sm">Close calls where people couldn&rsquo;t hear the signal that mattered.</p>
      </div>
    </div>
  )
}

/* ---------- 02 · Research ---------- */

function AwarenessDots() {
  return (
    <div data-mock className={cn(card, "flex flex-col gap-4 p-5")}>
      <p className="cs-eyebrow">Who knows the normal range?<Cite n={1} /></p>
      <div className="grid grid-cols-2 gap-5">
        {[
          { label: "Cholesterol and vision", pct: 52, note: "more than half" },
          { label: "Hearing", pct: 9, note: "9%" },
        ].map((r) => (
          <div key={r.label} className="space-y-2">
            <div className="grid grid-cols-10 gap-[3px]" aria-hidden>
              {Array.from({ length: 100 }).map((_, i) => (
                <span key={i} className="aspect-square rounded-full" style={{ background: i < r.pct ? INK : "color-mix(in oklab, currentColor 10%, transparent)" }} />
              ))}
            </div>
            <p className="text-sm font-medium">{r.note}</p>
            <p className="cs-caption">{r.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const PRIORITY: [React.ElementType, string, number][] = [
  [Stethoscope, "Annual physical", 72],
  [HeartPulse, "Cholesterol test", 70],
  [Eye, "Eye exam", 66],
  [PawPrint, "Vet visit", 59],
  [Ear, "Hearing check", 27],
]

function PriorityBars() {
  return (
    <div className={cn(card, "flex flex-col gap-4 p-5")}>
      <p className="cs-eyebrow">Very likely to do this year<Cite n={1} /></p>
      <div className="space-y-2.5">
        {PRIORITY.map(([I, label, v]) => {
          const low = label === "Hearing check"
          return (
            <div key={label} className="grid grid-cols-[20px_140px_minmax(0,1fr)_40px] items-center gap-2.5 text-sm">
              <I className={cn("h-4 w-4", low ? "text-red-600 dark:text-red-300" : "text-foreground/50")} aria-hidden />
              <span className={cn("truncate", low && "font-medium")}>{label}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-foreground/[0.06]">
                <span className="block h-full rounded-full" style={{ width: `${v}%`, background: low ? "#dc2626" : INK }} />
              </span>
              <span className={cn("text-right tabular-nums", low && "font-medium text-red-600 dark:text-red-300")}>{v}%</span>
            </div>
          )
        })}
      </div>
      <p className="cs-caption">People were 2 to 3 times more likely to plan everything else than a hearing check.</p>
    </div>
  )
}

function NoiseLadder() {
  const marks = [
    { db: 90, icon: Car, label: "Traffic", effect: "Damage after 2 to 4 hours" },
    { db: 110, icon: Volume2, label: "Night clubs, crowded restaurants", effect: "Damage right away" },
  ]
  return (
    <div className={cn(card, "flex flex-col gap-4 p-5")}>
      <p className="cs-eyebrow">Everyday noise, in dBA</p>
      <div className="relative pl-12">
        <div className="absolute top-0 bottom-0 left-4 w-2.5 rounded-full" style={{ background: `linear-gradient(to top, color-mix(in oklab, ${INK} 35%, transparent), #f59e0b, #dc2626)` }} aria-hidden />
        <div className="flex flex-col-reverse gap-6 py-1">
          {marks.map((m) => (
            <div key={m.db} className="flex items-center gap-3">
              <span className="w-12 shrink-0 text-lg font-medium tabular-nums">{m.db}</span>
              <Icon icon={m.icon} className={m.db > 100 ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"} />
              <div>
                <p className="text-sm font-medium">{m.label}</p>
                <p className="cs-caption">{m.effect}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function EarDamage() {
  const steps: [React.ElementType, string][] = [
    [Waves, "Loud sound reaches the inner ear"],
    [Wind, "Delicate hair cells bend and get damaged"],
    [Brain, "Weaker nerves send weaker signals to the brain"],
  ]
  return (
    <div className={cn(card, "flex flex-col gap-4 p-5")}>
      <p className="cs-eyebrow">How loud noise damages the ear<Cite n={2} /></p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {steps.map(([I, t], i) => (
          <div key={t} className="flex flex-1 items-center gap-2 sm:flex-col sm:items-start">
            <div className="flex w-full items-center gap-3 rounded-xl bg-foreground/[0.04] p-3 sm:flex-col sm:items-start">
              <Icon icon={I} />
              <p className="text-sm">{t}</p>
            </div>
            {i < steps.length - 1 && <ArrowRight className="hidden h-4 w-4 shrink-0 self-center text-foreground/30 sm:block" aria-hidden />}
          </div>
        ))}
      </div>
      <p className="cs-caption">Symptoms can show up right away or build slowly over years.</p>
    </div>
  )
}

function StreetStats() {
  const stats: [string, string, number][] = [
    ["116", "pedestrian deaths or injuries involving headphones, US 2004 to 2011", 3],
    ["74%", "of reports say the victim wore headphones at the time of the crash", 3],
    ["29%", "of reports say a warning sounded before the crash", 3],
    ["3×", "pedestrian injuries in six years as headphones spread (Maryland study)", 4],
  ]
  const blocked: [React.ElementType, string][] = [
    [Siren, "Sirens"],
    [Car, "Car horns"],
    [TrainFront, "Railroad bells"],
    [CircleAlert, "Screeching tires"],
  ]
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([n, t, c]) => (
          <div key={n} className={cn(card, "flex flex-col gap-1.5 p-4")}>
            <p className="text-3xl font-medium tracking-tight" style={{ color: INK }}>
              {n}
            </p>
            <p className="text-xs text-foreground/70">
              {t}
              <Cite n={c} />
            </p>
          </div>
        ))}
      </div>
      <div className={cn(card, "flex flex-wrap items-center gap-x-5 gap-y-3 p-4")}>
        <p className="flex items-center gap-2 text-sm font-medium">
          <EarOff className="h-4 w-4 text-red-600 dark:text-red-300" aria-hidden /> Loud music can drown out
        </p>
        {blocked.map(([I, t]) => (
          <span key={t} className="flex items-center gap-1.5 text-sm text-foreground/70">
            <I className="h-4 w-4" aria-hidden /> {t}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- 03 · Current solutions ---------- */

const SOLUTIONS: { icon: React.ElementType; name: string; issues: string[]; cite?: number }[] = [
  { icon: Headphones, name: "In-ear earphones", issues: ["High volume leads to hearing problems", "In the canal, more sound reaches the eardrum"] },
  { icon: Volume2, name: "Noise-cancelling", issues: ["People turn the volume up anyway", "They stop hearing their surroundings"] },
  { icon: Droplets, name: "Hygiene", issues: ["Traps moisture and bacteria", "Pushes earwax in and muffles sound"], cite: 5 },
  { icon: AudioLines, name: "Bone conduction", issues: ["Dizziness or vertigo from vibration", "Pressure on cheek, temple or jaw, and headaches"] },
]

function Solutions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SOLUTIONS.map((s) => (
        <div key={s.name} className={cn(card, "flex gap-3 p-4")}>
          <Icon icon={s.icon} className="bg-foreground/[0.06] text-foreground/70" />
          <div className="space-y-1.5">
            <p className="text-sm font-medium">
              {s.name}
              {s.cite && <Cite n={s.cite} />}
            </p>
            <ul className="space-y-1">
              {s.issues.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-foreground/70">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-red-500" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- 05 · Concept ---------- */

function ConceptParts() {
  const parts: [React.ElementType, string, string][] = [
    [Ear, "Ear cuff", "Wraps around the ear, nothing in the canal"],
    [Wind, "Mylar air pocket", "Attached to the cuff"],
    [Waves, "Air pumps", "Fill the pocket through a tube in the test rig"],
  ]
  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      <figure className="relative mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl">
        <Image src="/images/ebud/worn.webp" alt="E-Bud prototype worn on the ear: a white ear cuff trimmed with green lace, with a green mylar air pocket hanging below" width={1067} height={1600} className="h-auto w-full" />
        <span className="absolute top-[30%] left-[58%] rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-black shadow">Ear cuff</span>
        <span className="absolute top-[70%] left-[8%] rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-black shadow">Mylar air pocket</span>
      </figure>
      <div className="space-y-3">
        {parts.map(([I, t, d]) => (
          <div key={t} className={cn(card, "flex items-center gap-3 p-3.5")}>
            <Icon icon={I} />
            <div>
              <p className="text-sm font-medium">{t}</p>
              <p className="cs-caption">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- 06 · Prototype ---------- */

function Clip({ src, poster, caption, className }: { src: string; poster?: string; caption: string; className?: string }) {
  return (
    <figure className="space-y-2">
      <video src={src} poster={poster} autoPlay muted loop playsInline className={cn("w-full rounded-2xl bg-black object-cover", className)} />
      <figcaption className="cs-caption">{caption}</figcaption>
    </figure>
  )
}

const SOURCES: [string, string | null][] = [
  ["Sydlowski et al. (2022), Awareness, Perceptions, and Literacy Surrounding Hearing Loss and Hearing Rehabilitation Among the Adult Population in the United States. Otology & Neurotology (Cleveland Clinic survey), via NIH PMC", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8843398"],
  ["Cleveland Clinic: Noise-induced hearing loss", "https://my.clevelandclinic.org/health/diseases/21776-noise-induced-hearing-loss-nihl"],
  ["Lichenstein et al. (2012), Headphone use and pedestrian injury and death in the United States: 2004 to 2011. Injury Prevention", "https://pubmed.ncbi.nlm.nih.gov/22248915/"],
  ["University of Maryland Medical Center: Headphone-distracted pedestrians face death, serious injury", "https://www.eurekalert.org/news-releases/894249"],
  ["India Times: Earphones and earwax", null],
]

export function EbudCaseStudy() {
  return (
    <div className="space-y-24">
      <CaseHero
        slug="ebud"
        title="E-Bud: Protecting My Ears Without Losing the Street"
        roles={["Designer and maker, solo"]}
        tagline="An ear cuff with an inflatable mylar air pocket. Nothing goes in the ear canal."
        when="Physical prototype"
        forWhom="City walkers who live in headphones"
        summary="Research on hearing health and headphone risks, an air-pocket ear cuff, an inflation test and a 3D print. A Blender redesign is next."
      />

      <Section eyebrow="01 · The question" title="Why I started: noise cancelling vs. hearing the street">
        <p className={lead}>
          I grew up in one of the noisiest cities and wore headphones almost my entire life to block it out. I also saw, and lived through, close calls where people couldn&rsquo;t hear an important signal.
        </p>
        <Tension />
      </Section>

      <Section eyebrow="02 · Research" title="Hearing health: underrated, and at risk every day">
        <div className="grid items-stretch gap-3 md:grid-cols-2">
          <AwarenessDots />
          <PriorityBars />
        </div>
        <p className={lead}>Hearing loss builds slowly and often goes unnoticed. Noise pollution puts us at daily risk of irreversible damage, stress and poor sleep.</p>
        <div className="grid items-stretch gap-3 md:grid-cols-2">
          <NoiseLadder />
          <EarDamage />
        </div>
      </Section>

      <Section eyebrow="03 · Headphones on the street" title="Blocking noise also blocks warnings">
        <StreetStats />
      </Section>

      <Section eyebrow="04 · Current solutions" title="Earphones, noise cancelling and bone conduction: what each costs">
        <p className={lead}>Earplugs, noise-cancelling headphones and noise rules exist. But the devices we wear bring their own risks.</p>
        <Solutions />
      </Section>

      <Section eyebrow="05 · Opportunity" title="How might we">
        <div className="rounded-3xl p-6 text-white md:p-8" style={{ background: INK }}>
          <p className="max-w-[40ch] text-xl leading-snug font-medium text-balance md:text-2xl">
            How might we protect our ears from loud noises while still hearing important things around us?
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              [EarOff, "Block harmful noise"],
              [Bell, "Keep warnings audible"],
              [Ear, "Stay out of the ear canal"],
            ] as const
          ).map(([I, t]) => (
            <div key={t} className={cn(card, "flex items-center gap-3 p-3.5")}>
              <Icon icon={I} />
              <p className="text-sm font-medium">{t}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="06 · Concept" title="Mylar air pocket on an ear cuff">
        <p className={lead}>After exploring different materials and looks, I prototyped with mylar: an air pocket attached to an ear cuff.</p>
        <ConceptParts />
      </Section>

      <Section eyebrow="07 · Prototype" title="Inflation test and 3D print">
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Clip src="/videos/ebud-test.mp4" poster="/images/ebud/cover-poster.webp" caption="Testing inflation: small air pumps fill the pocket through a tube." className="aspect-video" />
          <Clip src="/videos/ebud-print.mp4" caption="3D printing the build." className="aspect-[4/3]" />
        </div>
      </Section>

      <Section eyebrow="08 · Next" title="Next step: a Blender redesign">
        <div className={cn(card, "flex items-center gap-3 p-4")}>
          <Icon icon={Box} />
          <p className="text-sm">Redesign the ear cuff and air pocket in Blender.</p>
        </div>
      </Section>

      <section className="space-y-3">
        <p className="cs-eyebrow">Sources</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs text-foreground/60">
          {SOURCES.map(([t, href], i) => (
            <li key={t} id={`src-${i + 1}`} className="scroll-mt-28">
              {href ? (
                <a href={href} target="_blank" rel="noreferrer" className="underline decoration-foreground/20 underline-offset-4 hover:text-foreground">
                  {t}
                </a>
              ) : (
                t
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
