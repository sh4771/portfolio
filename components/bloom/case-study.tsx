"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import {
  ArrowDown,
  ArrowRight,
  BellOff,
  Bluetooth,
  Cpu,
  Flower2,
  Gift,
  Hourglass,
  Lock,
  Monitor,
  Repeat,
  Search,
  Smartphone,
  Sprout,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CaseHero } from "@/components/case-hero"
import { Section } from "@/components/vendelux/kit"

/** Bloom pink from the case art. */
const INK = "#e4577a"
const TONE = "bg-[#e4577a]/12 text-[#b8324f] dark:text-[#f39bb0]"
const card = "rounded-2xl border border-border/60 bg-card"
const lead = "max-w-[60ch] text-base text-foreground/75"

function Icon({ icon: I, className }: { icon: React.ElementType; className?: string }) {
  return (
    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", TONE, className)}>
      <I className="h-4 w-4" aria-hidden />
    </span>
  )
}

function Cite({ n }: { n: number[] }) {
  return (
    <span className="align-super text-[10px] text-foreground/45">
      {n.map((x, i) => (
        <a key={x} href={`#src-${x}`} className="hover:text-foreground">
          {i ? "," : "["}
          {x}
          {i === n.length - 1 ? "]" : ""}
        </a>
      ))}
    </span>
  )
}

/** Embeds a piece of the original Bloom page. The page reports its own height. */
function Embed({ only, title, minH, className }: { only: "proto" | "stl"; title: string; minH: number; className?: string }) {
  const [h, setH] = useState(minH)
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.data?.bloomEmbed === only && typeof e.data.h === "number") setH(Math.max(minH, e.data.h))
    }
    window.addEventListener("message", on)
    return () => window.removeEventListener("message", on)
  }, [only, minH])
  return <iframe src={`/prototypes/bloom.html?only=${only}`} title={title} loading="lazy" style={only === "proto" ? { height: h } : undefined} className={cn("w-full border-0 bg-transparent", className)} />
}

/* ---------- 01 · The question ---------- */

function TakeVsGive() {
  return (
    <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
      <div className={cn(card, "flex flex-col gap-3 p-5")}>
        <Icon icon={Lock} className="bg-foreground/[0.06] text-foreground/60" />
        <p className="cs-eyebrow">Screen-time tools today</p>
        <div className="flex flex-wrap gap-1.5">
          {["Limits", "Lockouts", "Grey screens", "Do Not Disturb"].map((t) => (
            <span key={t} className="rounded-full bg-foreground/[0.06] px-2.5 py-1 text-xs text-foreground/70 line-through decoration-foreground/30">
              {t}
            </span>
          ))}
        </div>
        <p className="text-sm text-foreground/70">They take things away. When willpower runs out, the phone wins, and time off the phone leaves no visible proof.</p>
      </div>
      <div className="grid place-items-center" aria-hidden>
        <ArrowRight className="hidden h-5 w-5 text-foreground/30 md:block" />
        <ArrowDown className="h-5 w-5 text-foreground/30 md:hidden" />
      </div>
      <div className="flex flex-col gap-3 rounded-2xl p-5 text-white" style={{ background: INK }}>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20">
          <Flower2 className="h-4 w-4" aria-hidden />
        </span>
        <p className="text-xs tracking-[0.12em] text-white/80 uppercase">My question</p>
        <p className="text-lg leading-snug font-medium text-balance">What if putting the phone down gave you something back, something everyone at the table could see?</p>
      </div>
    </div>
  )
}

function ProblemStats() {
  const stats: [string, string, number[]][] = [
    ["10%", "of young adults given a 30-minute daily social-media limit stayed under it for even one week", [7]],
    ["3–5 min", "how often people in coffee-shop pairs checked their phones, usually held or left on the table", [4]],
    ["60M", "people use Forest, a focus timer built on a growing tree. A visible reward works better than a rule.", [10]],
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-3">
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
  )
}

/* ---------- 02 · Research ---------- */

type Q = { n: string; icon: React.ElementType; q: string; found: string; cite: number[]; from: string; to: string; decision: string }

const QS: Q[] = [
  {
    n: "Q1",
    icon: Users,
    q: "What is FOMO, really?",
    found: "A pervasive worry that other people are having rewarding experiences without you. Checking social media is how people cope, and people with a stronger need for connection feel it more.",
    cite: [1, 2],
    from: "A timer can fix it",
    to: "FOMO is social",
    decision: "Bloom has to answer FOMO with something social.",
  },
  {
    n: "Q2",
    icon: Hourglass,
    q: "Why do limits and DND keep failing?",
    found: "In one study more than half of participants never hit a 60-minute target on any day. When TikTok added break reminders, some users opened the app more.",
    cite: [7, 8],
    from: "Take things away",
    to: "Give something back",
    decision: "Reward, don't restrict. Bloom never locks anything. It only grows something when you stay away.",
  },
  {
    n: "Q3",
    icon: Smartphone,
    q: "Where is the phone during social time?",
    found: "Usually on the table, screen up. A phone in view made strangers feel less close. Even face-down it takes some attention, though that result hasn't always replicated.",
    cite: [3, 5, 6],
    from: "Hide the phone",
    to: "Make the back worth looking at",
    decision: "If the back is more beautiful than the screen, face-down becomes the default without any rule.",
  },
  {
    n: "Q4",
    icon: Sprout,
    q: "What makes a reward feel worth it?",
    found: "Forest grows a tree and kills it if you leave the app. It works, but the reward sits on the screen, so you look at your phone to enjoy it. Its founder said the visual alone wasn't enough until real trees were added.",
    cite: [9, 11],
    from: "Reward on the screen",
    to: "Reward in the room",
    decision: "The flower lives on the case back, physical and visible to others.",
  },
  {
    n: "Q5",
    icon: Repeat,
    q: "Can FOMO work in the other direction?",
    found: "In the phone-stacking game, phones go face-down in the middle of the table and the first person to grab theirs pays. Groups enforce the norm when the stakes are visible and shared.",
    cite: [12, 13],
    from: "Missing out on the feed",
    to: "Missing out on the table",
    decision: "When your friends' flowers bloom and yours is closed, what you're missing is the table.",
  },
]

function ResearchChain() {
  const [k, setK] = useState(0)
  const q = QS[k]
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Research questions" className="flex flex-wrap gap-1.5">
        {QS.map((x, i) => (
          <button key={x.n} role="tab" aria-selected={k === i} type="button" onClick={() => setK(i)} className={cn("rounded-full border px-3.5 py-2 text-xs transition-colors", k === i ? "border-foreground bg-foreground text-background" : "border-border/70 text-foreground/70 hover:border-foreground/40")}>
            {x.n} · {x.q}
          </button>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-4">
        {(
          ([
            ["Question", q.icon, <p key="q" className="text-base font-medium text-balance">{q.q}</p>],
            [
              "What I learned",
              Search,
                          <p key="f" className="text-sm text-foreground/75">
                {q.found}
                <Cite n={q.cite} />
              </p>,
            ],
            [
              "How my thinking changed",
              Repeat,
              <div key="s" className="space-y-1.5 text-sm">
                <p className="text-foreground/50 line-through decoration-foreground/30">{q.from}</p>
                <ArrowDown className="h-3.5 w-3.5 text-foreground/40" aria-hidden />
                <p className="font-medium" style={{ color: INK }}>
                  {q.to}
                </p>
              </div>,
            ],
            ["Decision", Flower2, <p key="d" className="text-sm font-medium">{q.decision}</p>],
          ] as [string, React.ElementType, React.ReactNode][])
        ).map(([label, I, body], i) => (
          <div key={label} className={cn("relative flex flex-col gap-3 rounded-2xl p-4", i === 3 ? "text-white" : card)} style={i === 3 ? { background: INK } : undefined}>
            <div className="flex items-center gap-2">
              {i === 3 ? (
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/20">
                  <I className="h-4 w-4" aria-hidden />
                </span>
              ) : (
                <Icon icon={I} className="h-8 w-8 rounded-lg" />
              )}
              <p className={cn("text-[11px] tracking-[0.12em] uppercase", i === 3 ? "text-white/80" : "text-foreground/55")}>
                {i + 1} · {label}
              </p>
            </div>
            {body}
          </div>
        ))}
      </div>
    </div>
  )
}

function Narrowing() {
  return (
    <div className={cn(card, "space-y-4 p-5")}>
      <p className="cs-eyebrow">How the five answers narrowed Bloom</p>
      <div className="flex flex-wrap items-center gap-2">
        {QS.map((q) => (
          <span key={q.n} className="flex items-center gap-2">
            <span className="rounded-full bg-foreground/[0.05] px-3 py-1.5 text-xs">
              <span className="text-foreground/45">{q.n}</span> {q.to}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-foreground/30" aria-hidden />
          </span>
        ))}
        <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white" style={{ background: INK }}>
          <Flower2 className="h-3.5 w-3.5" aria-hidden /> Bloom
        </span>
      </div>
      <blockquote className="border-l-2 pl-4 text-base text-balance" style={{ borderColor: INK }}>
        &ldquo;Don&rsquo;t fight the urge to check. Give people something better to look at, and put it where everyone can see it.&rdquo;
      </blockquote>
    </div>
  )
}

/* ---------- 03 · Hardware ---------- */

function Diagram({ src, w, h, alt, caption, className }: { src: string; w: number; h: number; alt: string; caption: string; className?: string }) {
  return (
    <figure className={cn("flex flex-col gap-3 overflow-hidden rounded-2xl border border-border/60 bg-white p-4", className)}>
      <p className="text-[11px] tracking-[0.12em] text-neutral-500 uppercase">{caption}</p>
      <Image src={src} alt={alt} width={w} height={h} className="mx-auto h-auto w-full" />
    </figure>
  )
}

function SignalPath() {
  const steps: [React.ElementType, string, string][] = [
    [Smartphone, "iPhone + Bloom app", "Motion sensors detect the phone is face-down"],
    [Bluetooth, "Bluetooth", "Sends the minutes and growth stage"],
    [Cpu, "Display driver", "Connects to the panel through the flex cable"],
    [Monitor, "Case-back panel", "Shows the flower to the room"],
  ]
  return (
    <div className={cn(card, "space-y-3 p-5")}>
      <p className="cs-eyebrow">Signal path (concept)</p>
      <div className="grid gap-2 md:grid-cols-4">
        {steps.map(([I, t, d], i) => (
          <div key={t} className="flex items-center gap-2">
            <div className="flex flex-1 items-center gap-3 rounded-xl bg-foreground/[0.04] p-3 md:flex-col md:items-start">
              <Icon icon={I} />
              <div>
                <p className="text-sm font-medium">{t}</p>
                <p className="cs-caption">{d}</p>
              </div>
            </div>
            {i < steps.length - 1 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-foreground/30 md:block" aria-hidden />}
          </div>
        ))}
      </div>
    </div>
  )
}

const PHOTOS: [string, string, string, number, number][] = [
  ["/images/bloom/ortho-drawing.webp", "Orthographic drawing", "3.08 × 6.06 in overall, R.1 edge fillets, and the first back window.", 1100, 715],
  ["/images/bloom/first-print.webp", "First print: fit check", "Wall thickness, camera cutout, and inner lip.", 696, 1100],
  ["/images/bloom/fusion-slot.webp", "Fusion 360: cutting the slot", "A section plane at the bottom edge sets where the cartridge enters and leaves.", 980, 724],
  ["/images/bloom/seated.webp", "Working prototype: display seated", "The flex cable runs out the bottom slot. The wear at that corner shows how tight the fit was.", 1100, 825],
]

function Versions() {
  const v: [string, string][] = [
    ["Constraint", "The screen sits inside a case that still feels normal, and it has to come back out."],
    ["v1 · Window", "A display window on the back, drawn to the iPhone's 3.08 × 6.06 in outline."],
    ["v2 · Slot", "A slot through the bottom edge, so the panel enters from the side instead of the back."],
    ["Final · Cartridge", "A slide-out box. The display drops in from the bottom, the cable runs out, and the box pulls out for service."],
  ]
  return (
    <ol className="grid gap-2 md:grid-cols-4">
      {v.map(([t, d], i) => (
        <li key={t} className={cn("rounded-2xl p-4", i === 3 ? "text-white" : card)} style={i === 3 ? { background: INK } : undefined}>
          <p className={cn("text-sm font-medium", i === 0 && "text-foreground/60")}>{t}</p>
          <p className={cn("mt-1 text-xs", i === 3 ? "text-white/85" : "text-foreground/65")}>{d}</p>
        </li>
      ))}
    </ol>
  )
}

/* ---------- 05 · Compare ---------- */

const ROWS: [string, string, string, string][] = [
  ["Core motivator", "Personal calm and steady growth", "Shared stakes, so FOMO points back at the table", "Collecting, with a memory attached to each flower"],
  ["Picking up early", "The flower closes and rests. No penalty.", "Your flower closes in the bouquet everyone can see", "The flower pauses. Only finished blooms get pressed."],
  ["Back display", "Pink rhinestone art, a potted flower that grows into a bouquet", "Sky-blue daisy art, plus a strip of friends' mini cases", "Cream polka-dot keepsake art with a pressed flower"],
  ["Risk", "Weakest pull when nobody's watching", "Social pressure can tip into shame", "Can turn into a streak chore"],
]

function Compare() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/60">
            <th className="p-4" />
            {["A · Quiet Garden", "B · Table Mode", "C · Herbarium"].map((t, i) => (
              <th key={t} className="p-4 font-medium" style={i === 1 ? { color: INK } : undefined}>
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, ...cells]) => (
            <tr key={label} className="border-b border-border/40 last:border-0">
              <th className="p-4 align-top text-[11px] font-normal tracking-[0.12em] text-foreground/55 uppercase">{label}</th>
              {cells.map((c, i) => (
                <td key={i} className={cn("p-4 align-top text-foreground/75", label === "Risk" && "text-red-700/80 dark:text-red-300/80")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function FinalStack() {
  return (
    <div className="grid items-stretch gap-3 md:grid-cols-3">
      {(
        [
          [Flower2, "A · Quiet Garden", "The default for solo use. No penalty for picking up early.", false],
          [Users, "B · Table Mode", "Switches on when other Bloom users are nearby, so FOMO points back at the table.", true],
          [Gift, "C's collection", "Becomes the Garden tab.", false],
        ] as const
      ).map(([I, t, d, hot]) => (
        <div key={t} className={cn("flex flex-col gap-3 rounded-2xl p-4", hot ? "text-white" : card)} style={hot ? { background: INK } : undefined}>
          {hot ? (
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20">
              <I className="h-4 w-4" aria-hidden />
            </span>
          ) : (
            <Icon icon={I} />
          )}
          <p className="text-sm font-medium">{t}</p>
          <p className={cn("text-sm", hot ? "text-white/85" : "text-foreground/70")}>{d}</p>
        </div>
      ))}
    </div>
  )
}

const SOURCES: [string, string][] = [
  ["Przybylski, Murayama, DeHaan & Gladwell (2013). Motivational, emotional, and behavioral correlates of fear of missing out. Computers in Human Behavior 29(4)", "https://doi.org/10.1016/j.chb.2013.02.014"],
  ["Cornell SC Johnson (2024). What fuels our fear of missing out? JPSP", "https://news.cornell.edu/index%2ephp/node/329229"],
  ["Przybylski & Weinstein (2012), via BPS Research Digest", "https://bps.org.uk/research-digest/how-mere-presence-mobile-phone-harms-face-face-conversations"],
  ["Misra et al. (2014). The iPhone Effect. Environment & Behavior", "https://www.livescience.com/46817-smartphones-lower-conversation-quality.html"],
  ["Ward, Duke, Gneezy & Bos (2017). Brain Drain. JACR 2(2)", "https://news.utexas.edu/2017/06/26/the-mere-presence-of-your-smartphone-reduces-brain-power"],
  ["Replication of Brain Drain. Acta Psychologica (2022)", "https://pubmed.ncbi.nlm.nih.gov/36007374/"],
  ["APS (2026). For young adults, limiting social media use doesn't improve well-being", "https://www.psychologicalscience.org/news/2026-aug-young-adults-social-media-well-being.html"],
  ["University of Mississippi (2025). Efforts to reduce TikTok screen time often increase usage", "https://olemiss.edu/news/2025/05/tiktok-detox-paradox/index.html"],
  ["Forest (application), Wikipedia", "https://en.wikipedia.org/wiki/Forest_(application)"],
  ["Forest, App Store listing", "https://apps.apple.com/app/866450515"],
  ["Forest, behind the scenes (App Store story)", "https://apps.apple.com/fr/story/id1457945056?l=en"],
  ["The Phone Stacking Game, TechCrunch", "https://techcrunch.com/?p=493001"],
  ["NPR (2014). Smartphones at restaurants and dinner", "https://www.npr.org/sections/alltechconsidered/2014/04/14/301819223/smartphones-at-restaurants-and-dinner"],
]

export function BloomCaseStudy() {
  return (
    <div className="space-y-24">
      <CaseHero
        slug="bloom"
        title="Bloom: A Phone Case That Grows When You Look Up"
        roles={["Research", "Industrial design", "CAD", "UI/UX"]}
        tagline="A 3D-printed iPhone case with a small display on the back. Put the phone face-down and a flower grows where everyone at the table can see it."
        when="Hardware + app concept"
        forWhom="People whose phone sits on the table while they're with friends"
        summary="5 research questions, a case with a slide-in display cartridge, and 3 app directions you can try."
        links={[{ label: "Try the prototype", href: "#prototype" }]}
      />

      <Section eyebrow="01 · The question" title="Do Not Disturb hides notifications, not the pull to check">
        <p className={lead}>Screen-time tools work by taking things away. I wanted to know why they keep failing, and what would work instead.</p>
        <TakeVsGive />
        <ProblemStats />
      </Section>

      <Section eyebrow="02 · Research" title="5 questions: what I learned, what changed, what I decided">
        <p className={lead}>I started with FOMO because it&rsquo;s the reason people pick the phone back up. Each answer narrowed what Bloom had to be. Tap through the questions.</p>
        <ResearchChain />
        <Narrowing />
      </Section>

      <Section eyebrow="03 · Hardware" title="A custom case, because the screen had to live inside it">
        <p className={lead}>No case you can buy has room for a display. So I designed a shell with a hidden pocket behind the back wall and a slide-out cartridge that carries the panel in through the bottom edge.</p>
        <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Diagram src="/images/bloom/exploded.webp" w={1178} h={920} alt="Exploded view: 3D-printed shell, bottom slot, display panel, slide-out cartridge, iPhone" caption="How it fits together · exploded view" />
          <div className="space-y-3">
            <Diagram src="/images/bloom/slidein.webp" w={728} h={1242} alt="Back view: the cartridge with the display slides into the case from the bottom" caption="How the screen goes in · back view" className="[&_img]:max-w-[220px]" />
            <ol className="space-y-1.5">
              {["Pull the cartridge out through the bottom slot", "Seat the display panel in the cartridge", "Slide it back in. The panel lines up with the window."].map((t, i) => (
                <li key={t} className="flex items-center gap-2.5 text-sm">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-medium text-white" style={{ background: INK }}>
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Diagram src="/images/bloom/xsection.webp" w={2036} h={496} alt="Cross-section: shell back wall, display panel on the cartridge floor, iPhone below, flex cable out the bottom slot, 9.4 mm total" caption="Cross-section · side view (schematic, not to scale)" />
        <SignalPath />
      </Section>

      <Section eyebrow="04 · Building it" title="From drawing to a working prototype">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PHOTOS.map(([src, t, d, w, h]) => (
            <figure key={src} className={cn(card, "overflow-hidden")}>
              <div className="relative aspect-[4/3] bg-foreground/[0.04]">
                <Image src={src} alt={t} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <figcaption className="space-y-1 p-3.5">
                <p className="text-sm font-medium">{t}</p>
                <p className="cs-caption">{d}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <figure className={cn(card, "grid overflow-hidden sm:grid-cols-[minmax(0,280px)_1fr]")}>
          <div className="relative aspect-[4/5] bg-foreground/[0.04] sm:aspect-auto sm:min-h-[300px]">
            <Image
              src="/images/bloom/failed-print.webp"
              alt="Two failed black 3D-printed phone case backs, patchy and thin with gaps in the back wall"
              fill
              sizes="(min-width: 640px) 280px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="flex flex-col justify-center gap-2 p-5">
            <p className="text-[11px] tracking-[0.12em] text-foreground/55 uppercase">What didn&apos;t work</p>
            <p className="text-lg leading-snug font-medium">The first prints failed: the case was too thin</p>
            <p className="text-sm text-foreground/70">
              The backs came out patchy and flimsy, with gaps in the wall. I traced it to the thickness, redesigned the case with
              thicker walls, and printed it again.
            </p>
          </figcaption>
        </figure>
        <Versions />
        <figure className={cn(card, "overflow-hidden")}>
          <Embed only="stl" title="3D model of the bare Bloom shell, drag to rotate" minH={360} className="h-[360px]" />
          <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 p-3.5">
            <span className="text-sm font-medium">Bare shell print file · drag to rotate</span>
            <span className="cs-caption">final_project10.9_v3.stl · 78 × 154 × 9.4 mm, without the cartridge</span>
          </figcaption>
        </figure>
      </Section>

      <Section id="prototype" eyebrow="05 · Explorations" title="3 app directions: Quiet Garden, Table Mode, Herbarium">
        <p className="flex items-center gap-2 text-sm text-foreground/70">
          <BellOff className="h-4 w-4" style={{ color: INK }} aria-hidden /> Pick a direction, then tap &ldquo;Flip phone face-down&rdquo; and watch the back grow.
        </p>
        <div className="overflow-hidden rounded-2xl border border-border/60">
          <Embed only="proto" title="Bloom clickable prototype with three app directions" minH={840} />
        </div>
      </Section>

      <Section eyebrow="06 · Comparing versions" title="Each direction motivates people differently">
        <Compare />
      </Section>

      <Section eyebrow="07 · Final direction" title="Ship Table Mode on top of Quiet Garden">
        <p className={lead}>Most of the research points to the social effect (Q1, Q5), and the no-penalty default keeps Bloom feeling kind.</p>
        <FinalStack />
      </Section>

      <section className="space-y-3">
        <p className="cs-eyebrow">Sources</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs text-foreground/60">
          {SOURCES.map(([t, href], i) => (
            <li key={href} id={`src-${i + 1}`} className="scroll-mt-28">
              <a href={href} target="_blank" rel="noreferrer" className="underline decoration-foreground/20 underline-offset-4 hover:text-foreground">
                {t}
              </a>
            </li>
          ))}
        </ol>
        <p className="cs-caption pt-2">Concept prototype. All friend names and garden history in the prototype are placeholder data.</p>
      </section>
    </div>
  )
}
