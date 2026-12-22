"use client"

import Image from "next/image"
import Link from "next/link"
import { Hourglass, Lock } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { DEFAULT_ORDER, FIELDS, VENDELUX_ALSO, WorkPicker, useFlip } from "@/components/work-picker"
import { ArrowUp } from "lucide-react"
import { CoverMeta, ProjectCover, type CoverSpec } from "@/components/project-cover"
import { COVERS } from "@/lib/covers"

export interface CaseStudy {
  slug: string
  title: string
  /** Short name shown under the cover. */
  name?: string
  /** Clean gallery cover built from prototype screens. */
  cover?: CoverSpec
  /** Minutes to read the case study (words / 230 wpm, plus time for images). */
  readMins?: number
  description: string
  tags: string[]
  category: string
  image: string
  /** When false, project stays routable at /work/[slug] but is omitted from the homepage grid. */
  showOnHomepage?: boolean
  /** Optional AI-adjacent tools (shown as small chips under tags). */
  aiTools?: string[]
  softSkills: string[]
  /** Logo-style artwork: white field + contain in the card frame */
  cardTreatAsLogo?: boolean
  /** Optional: play a looping video inside a device mockup frame instead of a static image */
  video?: string
  mockupFrame?: string
  mockupBounds?: { left: number; right: number; top: number; bottom: number }
  /** Card meta: "2026 | context", then the title, then the company. */
  context?: string
  company?: string
  /** Case study not published yet: the card shows without a link. */
  soon?: boolean
  /** Featured projects span the full grid row with a wider frame. */
  featured?: boolean
  /** Shown as a bento: the main card plus one tile per sub-project. */
  group?: {
    label: string
    meta: string
    locked?: boolean
    /** Where the big cover links; defaults to the project's own page. */
    href?: string
    /** Sub-projects open as tabs of the parent page unless an item has its own href. */
    items: { slug: string; title: string; challenge: string; image?: string; soon?: boolean; readMins?: number; href?: string }[]
  }
}

const projects: CaseStudy[] = [
  {
    slug: "vendelux",
    name: "Vendelux: How event teams target, plan, and connect",
    cover: COVERS["vendelux"],
    readMins: 24,
    title: "Designing How Event Teams Target, Plan, and Connect",
    description:
      "At Vendelux I support product UI and system design on an AI-powered B2B event intelligence platform that helps teams identify high-ROI conferences, pre-book qualified meetings, and connect event spend to pipeline in Salesforce and HubSpot.",
    tags: ["2026", "Product Design", "B2B"],
    context: "B2B event intelligence",
    company: "Vendelux",
    category: "Product Design",
    softSkills: ["Design ownership", "Systems thinking", "Cross-functional collaboration"],
    image: "/images/vendelux-cover-poster.jpg",
    video: "/videos/vendelux-cover.mp4",
    featured: true,
    aiTools: ["Claude Code", "Claude Design", "Figma MCP", "Cursor"],
    group: {
      label: "Vendelux",
      meta: "Product Designer · 2026",
      locked: true,
      items: [
        { slug: "segments", readMins: 5, title: "Segments", challenge: "Guiding marketers to the right audience", image: "/images/vendelux/thumbs/segments.jpg" },
        { slug: "campaign-admin", readMins: 10, title: "Campaign Admin", challenge: "Turning a cut feature into a faster setup flow", image: "/images/vendelux/thumbs/campaign-admin.jpg" },
        { slug: "roi-calculator", readMins: 6, title: "ROI Calculator", challenge: "Making event ROI forecasts more reliable", image: "/images/vendelux/thumbs/roi-calculator.jpg" },
        { slug: "meeting-planner", readMins: 9, title: "Meeting Planner", challenge: "Making a forecast people can trust", image: "/images/vendelux/thumbs/meeting-planner.jpg" },
      ],
    },
  },
  {
    slug: "passiton",
    name: "PASSIT ON: Traceable garment lifecycles",
    cover: COVERS["passiton"],
    readMins: 8,
    title: "PASSIT ON: Designing Traceable Garment Lifecycles",
    description:
      "Led research and end-to-end design of a blockchain-enabled fashion reuse app focused on extending garment lifecycle through traceability.",
    tags: ["2026", "UI/UX Design", "Case Study"],
    context: "Columbia University Thesis",
    category: "Product Design",
    softSkills: ["Human-centered design", "Research synthesis", "0-to-1 product thinking"],
    image: "/images/passiton.jpg",
    video: "/videos/passiton-cover.mp4",
    aiTools: ["Claude Code", "Cursor"],
  },
  {
    slug: "greener-routes",
    name: "Greener Walking Routes",
    cover: COVERS["greener-routes"],
    readMins: 5,
    title: "Greener Walking Routes",
    description:
      "A walking-navigation prototype that recommends routes with higher green exposure, built for Computational Modeling at Columbia GSAPP, advised by Luc Wilson and Meli Harvey.",
    tags: ["2026", "Spatial Design", "In progress"],
    context: "Columbia GSAPP, Palantir Design Challenge",
    category: "Spatial Design",
    softSkills: [],
    image: "/images/greener-routes/screen-route-choice.png",
    video: "/videos/greener-routes-cover.mp4",
  },
  {
    slug: "team-alignment",
    name: "Designing for Alignment in Fast-Paced Product Teams",
    cover: COVERS["team-alignment"],
    readMins: 6,
    title: "Designing for Alignment in Fast-Paced Product Teams",
    description: "TaskMaster, a change-aware project management platform that helps teams understand the impact of a change and coordinate next steps. Design challenge for Revolut.",
    tags: ["2026", "Product Design", "Design challenge"],
    context: "Revolut Design Challenge",
    category: "Product Design",
    softSkills: [],
    image: "/images/team-alignment/screen-home.webp",
  },
  {
    slug: "along",
    name: "Along: Sidequests on your everyday walk",
    cover: COVERS["along"],
    readMins: 3,
    title: "Along: Making the Everyday Walk Worth Taking the Long Way",
    description:
      "A walking app for New York that tucks small sidequests into the route you already take, with a companion, Lolo, who grows with every walk.",
    tags: ["2026", "Product Design", "Designathon"],
    category: "Product Design",
    softSkills: ["UX research", "Interaction design", "Brand"],
    image: "/images/along/cover.webp",
    aiTools: ["Figma"],
  },
  {
    slug: "along-xr",
    name: "Along XR: Along, beyond the screen",
    cover: COVERS["along-xr"],
    readMins: 6,
    title: "Along XR: Along, Beyond the Screen",
    description: "An independent AR eyewear exploration that takes Along off the phone: gaze, voice and a temple tap, and Lolo walking beside you.",
    tags: ["2026", "Spatial Computing", "Independent"],
    category: "Product Design",
    softSkills: ["Interaction design", "Spatial UX", "Prototyping"],
    image: "/images/along-xr/activate-3-lolo.webp",
    aiTools: ["Claude Code"],
  },
  {
    slug: "mini-violet",
    name: "Mini Violet: an AI guide for this portfolio",
    cover: COVERS["mini-violet"],
    readMins: 4,
    title: "Designing Mini Violet, an AI Guide for My Portfolio",
    description: "A guardrailed AI guide that answers questions about my work using only what I've published, with a built-in fallback.",
    tags: ["2026", "AI Product Design", "Shipped"],
    category: "Product Design",
    softSkills: ["Conversation design", "AI guardrails", "Front-end"],
    image: "/images/covers/posters/covers-mini-violet-poster.jpg",
    aiTools: ["Gemini", "Claude Code"],
  },
  {
    slug: "adhd-planner",
    name: "ADHD Planner: from brain dump to a planned day",
    cover: COVERS["adhd-planner"],
    readMins: 6,
    title: "Designing a Day Planner for ADHD Brains",
    description:
      "An ADHD day planner that turns a messy brain dump into a scheduled, reminded day, so saving a task costs one sentence instead of six decisions.",
    tags: ["2026", "Product Design", "Concept"],
    category: "Product Design",
    softSkills: ["UX research", "Competitive audit", "Prototyping"],
    image: "/images/covers/posters/covers-adhd-planner-poster.jpg",
    aiTools: ["Claude Code"],
  },
  {
    slug: "bloom",
    name: "Bloom: A phone case that grows when you look up",
    cover: COVERS["bloom"],
    readMins: 5,
    title: "Bloom: a phone case that grows when you look up",
    description: "A 3D-printed iPhone case with a display on the back. Put the phone face-down and a flower grows where everyone at the table can see it.",
    tags: ["2026", "Hardware + app", "Concept"],
    category: "Product Design",
    softSkills: ["Research to decisions", "Industrial design", "Prototyping"],
    image: "/images/bloom/hero.webp",
    aiTools: ["Fusion 360"],
  },
  {
    slug: "reconcile",
    name: "Reconcile: Explaining seller payouts",
    cover: COVERS["reconcile"],
    readMins: 4,
    title: "Reconcile: Explaining Why a Seller Payout Doesn't Match",
    description:
      "A payout reconciliation app that tells a marketplace finance manager why a seller payout differs from what the ledger expected, without touching the numbers.",
    tags: ["2026", "Fintech", "Product Design"],
    category: "Product Design",
    softSkills: ["Research to decisions", "Edge-case thinking", "Design systems"],
    image: "/images/reconcile/cover.webp",
    aiTools: ["Claude Design", "Claude Code"],
  },
  {
    slug: "games4peace",
    name: "Games4Peace: Casual play for social impact",
    cover: COVERS["games4peace"],
    readMins: 4,
    title: "Turning Casual Play into Measurable Social Impact",
    description:
      "Designing an interactive system that transforms playful user interactions into measurable social impact.",
    tags: ["2024–2025", "UI/UX Design", "Case Study"],
    category: "Product Design",
    softSkills: ["Design thinking", "Behavioral insight", "Systems thinking"],
    image: "/images/games4peace.jpg",
    video: "/videos/games4peace-hero.mp4",
    aiTools: ["Cursor", "Claude Code"],
  },
  {
    slug: "schedulink",
    name: "ScheduLink: Real-time plans with friends",
    cover: COVERS["schedulink"],
    readMins: 4,
    title: "Real-Time Availability for Social Planning",
    description:
      "Designing a social scheduling system that helps college students coordinate spontaneous plans.",
    tags: ["2025", "Product Design", "UX Design", "Interaction Design"],
    category: "Interaction Design",
    softSkills: ["Interaction design", "Rapid prototyping", "User advocacy"],
    image: "/images/schedulink.jpg",
    aiTools: ["Cursor", "Claude Code", "V0"],
  },
  {
    slug: "cast",
    name: "C.A.S.T.: A stabilizing torso for postural control",
    cover: COVERS["cast"],
    readMins: 2,
    title: "Restoring Postural Control: A Cable-Activated Stabilizing Torso (C.A.S.T.)",
    description:
      "Designing a wearable assistive device that helps restore postural stability for spinal cord injury patients.",
    tags: ["2025", "Wearable Design", "UX Research", "Human-Centered Robotics"],
    category: "UX Research",
    softSkills: ["Human-centered research", "Systems thinking", "Cross-disciplinary collaboration"],
    image: "/images/cast.jpg",
    aiTools: ["ChatGPT", "Perplexity", "Gemini"],
  },
  {
    slug: "ebud",
    name: "E-Bud: Ear protection that keeps the street audible",
    cover: COVERS["ebud"],
    readMins: 3,
    showOnHomepage: false, // shown in For Fun
    title: "E-Bud: Protecting My Ears Without Losing the Street",
    description: "An ear cuff with an inflatable mylar air pocket that protects hearing without going in the ear canal, so warnings on the street still get through.",
    tags: ["Wearable", "Physical prototype"],
    category: "Wearable Design",
    softSkills: ["Research", "Physical prototyping", "3D printing"],
    image: "/images/ebud/worn.webp",
  },
  {
    slug: "clinical-trials",
    name: "Altrovia: Trustworthy AI signals for clinical trials",
    cover: COVERS["clinical-trials"],
    readMins: 5,
    showOnHomepage: false, // shown in For Fun
    title: "Altrovia: Trustworthy AI Signals for Clinical Trial Teams",
    description:
      "Adobe Designathon: clinical trial intelligence platform for clearer decisions, transparent AI recommendations, and actionable dashboards.",
    tags: ["2026", "UI/UX Design", "Case Study"],
    category: "Product Design",
    softSkills: ["Design thinking", "Decision framing", "Design ownership"],
    image: "/images/clinical-trials/monitor-mockup-static.png",
    aiTools: ["Claude Code", "Cursor", "Figma MCP"],
    video: "/videos/clinical-trials-prototype.mov#t=3",
  },
]

function Wrap({ project, children }: { project: CaseStudy; children: React.ReactNode }) {
  if (project.soon) return <div className="group block w-full cursor-default text-left">{children}</div>
  return (
    <Link href={`/work/${project.slug}`} className="group block w-full text-left">
      {children}
    </Link>
  )
}

export function CaseStudyCard({ project, inGroup = false }: { project: CaseStudy; inGroup?: boolean }) {
  const year = project.tags[0] ?? ""
  return (
    <>
      <Wrap project={project}>
        <article>
          {project.cover ? (
            <ProjectCover spec={project.cover} alt={`${project.name ?? project.title} cover`} large={inGroup} className={project.cover.bg === "#ffffff" ? "ring-1 ring-inset ring-black/5" : undefined} />
          ) : (
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-card">
              <Image src={project.image} alt={`${project.title} preview`} fill className="object-cover" sizes="400px" />
            </div>
          )}
          <CoverMeta
            year={year}
            title={project.name ?? project.title}
            readMins={project.readMins}
            extra={project.group ? ` · ${project.group.items.filter((x) => !x.soon).length} projects` : undefined}
            context={project.context}
            company={project.company}
          />
          {project.soon ? (
            <span className="mt-2 inline-block rounded-full bg-foreground/[0.06] px-2.5 py-1 text-xs font-semibold tracking-wide text-foreground/55 uppercase">
              Case study coming soon
            </span>
          ) : null}
        </article>
      </Wrap>
    </>
  )
}

/* A Vendelux sub-project tile, opening its own panel. */
function GroupTile({ parent, item, index }: { parent: CaseStudy; item: NonNullable<CaseStudy["group"]>["items"][number]; index: number }) {
  const href = item.href ?? `/work/${parent.slug}?project=${item.slug}`
  return (
    <>
      <Link
        href={href}
        className={`group/tile grid h-full w-full grid-cols-[104px_1fr] items-center gap-3 rounded-2xl p-2.5 text-left transition-[border-color,transform] duration-200 hover:translate-x-0.5 sm:grid-cols-[120px_1fr] ${
          item.soon ? "border border-dashed border-foreground/25 hover:border-foreground/45" : "border border-border/60 bg-card hover:border-foreground/30"
        }`}
      >
        {item.image ? (
          <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-white">
            <Image src={item.image} alt="" fill className="object-cover object-left-top transition-transform duration-500 group-hover/tile:scale-105" sizes="120px" />
          </span>
        ) : (
          <span aria-hidden className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-foreground/20 text-foreground/40">
            <Hourglass className="h-5 w-5" />
          </span>
        )}
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] text-foreground/45">
            {String(index + 1).padStart(2, "0")} · {item.title}
            {item.soon && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-px text-[10px] font-semibold tracking-wide text-amber-800 uppercase dark:text-amber-300">Coming soon</span>
            )}
          </span>
          <span className="mt-0.5 block text-[17px] font-medium leading-snug text-foreground">{item.challenge}</span>
          {item.readMins ? <span className="mt-0.5 block text-sm text-foreground/45">{item.readMins} min read</span> : null}
        </span>
      </Link>
    </>
  )
}

/** Featured company card with a tile per sub-project, so all of them are visible from the homepage. */
function GroupedCaseStudy({ project }: { project: CaseStudy }) {
  const g = project.group!
  return (
    <div className="sm:col-span-2 lg:col-span-3">
      <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-foreground/60">
        <span className="font-medium text-foreground">{g.label}</span>
        <span>· {g.meta}</span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-foreground/50">
          {g.items.filter((x) => !x.soon).length} projects
          {g.items.some((x) => x.soon) && <> · {g.items.filter((x) => x.soon).length} in progress</>}
          {g.locked && (
            <>
              <span aria-hidden>·</span>
              <Lock className="h-3 w-3" aria-hidden />
              Password protected
            </>
          )}
        </span>
      </div>
      {/* The cover spans two grid columns and the tiles fill the third, so both share one height and the grid's edges. */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Link href={g.href ?? `/work/${project.slug}`} className="group block lg:col-span-2">
          <ProjectCover spec={project.cover!} alt={`${project.name ?? project.title} cover`} large className="h-full" />
        </Link>
        <ol className="flex flex-col gap-3">
          {g.items.map((item, i) => (
            <li key={item.slug} className="lg:flex-1">
              <GroupTile parent={project} item={item} index={i} />
            </li>
          ))}
        </ol>
        <Link href={g.href ?? `/work/${project.slug}`} className="group -mt-3 block lg:col-span-2">
          <CoverMeta
            year={project.tags[0] ?? ""}
            title="Designing how event teams target, plan, and connect"
            context={project.context}
            company={project.company}
          />
        </Link>
      </div>
    </div>
  )
}

const bySlug = (slug: string) => projects.find((p) => p.slug === slug)

/** Along and Along XR are sister projects: side by side in the list, each pointing to the other. */
const SISTERS: Record<string, { href: string; label: string }> = {
  along: { href: "/work/along-xr", label: "Sister project: Along XR" },
  "along-xr": { href: "/work/along", label: "Sister project: Along" },
}
const ALL_SLUGS = [...new Set([...DEFAULT_ORDER, ...FIELDS.flatMap((f) => f.top.map((t) => t.slug))])]

/** A work card that can carry a rank and a short reason when a field is picked. */
function RankedCard({ project, rank, why }: { project: CaseStudy; rank?: number; why?: string }) {
  return (
    <div className="relative">
      {rank ? (
        <span aria-hidden className="pointer-events-none absolute top-3 left-3 z-10 grid h-7 w-7 place-items-center rounded-full bg-[#4a0e4e] text-xs font-bold text-white shadow-sm dark:bg-[#d9a6dd] dark:text-[#1c1a16]">
          {rank}
        </span>
      ) : null}
      <CaseStudyCard project={project} />
      {SISTERS[project.slug] ? (
        <Link href={SISTERS[project.slug].href} className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#f7dc6f] px-2.5 py-1 text-[11px] font-semibold text-[#1c1a16] transition-opacity hover:opacity-80">
          <span aria-hidden>↔</span> {SISTERS[project.slug].label}
        </Link>
      ) : null}
      {why ? <p className="mt-1 text-[15px] font-medium text-[#4a0e4e] dark:text-[#d9a6dd]">{why}</p> : null}
    </div>
  )
}

export function CaseStudyGrid() {
  const [field, setField] = useState(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const capture = useFlip(gridRef, field)
  const pick = (i: number) => {
    if (i === field) return
    capture()
    setField(i)
  }

  // Old shared links pointed at a panel (#p-slug). Send them to the case study page.
  useEffect(() => {
    const m = window.location.hash.match(/^#p-(.+)$/)
    if (!m || m[1] === "dating-app-for-dogs") return
    const slug = m[1]
    const sub = slug.match(/^vendelux-(.+)$/)
    window.location.replace(sub ? `/work/vendelux?project=${sub[1]}` : `/work/${slug}`)
  }, [])

  const vendelux = bySlug("vendelux")!
  const top = FIELDS[field].top
  const rest = DEFAULT_ORDER.filter((slug) => !top.some((t) => t.slug === slug))
  // A picked field shows only its own work; "featured work" shows the featured list.
  const ordered = field === 0 ? rest.map((slug) => ({ slug, rank: 0, why: "" })) : top.map((t) => ({ slug: t.slug, rank: 0, why: t.why }))
  // Grid order: 0 Vendelux, 1 picker, 2 "Also at Vendelux", then cards.
  const orderOf = (pos: number) => pos + 3

  return (
    <section id="work" className="pb-24 pt-6">
      <div className="site-wide">
        <div ref={gridRef} className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <div style={{ order: 0 }} className="sm:col-span-2 lg:col-span-3">
            <GroupedCaseStudy project={vendelux} />
          </div>
          <div style={{ order: 1 }} className="-mb-4 sm:col-span-2 lg:col-span-3">
            <WorkPicker value={field} onChange={pick} />
          </div>
          {/* Every card stays mounted in one fixed DOM order; only CSS order changes, so covers never reload. */}
          {ALL_SLUGS.map((slug) => {
            const project = bySlug(slug)
            if (!project) return null
            const pos = ordered.findIndex((o) => o.slug === slug)
            const o = ordered[pos]
            return (
              <div key={slug} data-flip={slug} hidden={pos < 0} style={{ order: pos < 0 ? 999 : orderOf(pos) }}>
                <RankedCard project={project} rank={o?.rank || undefined} why={o?.why || undefined} />
              </div>
            )
          })}
          {field !== 0 && VENDELUX_ALSO[FIELDS[field].label] && (
            <div style={{ order: 2 }} className="-mt-4 space-y-2 sm:col-span-2 lg:col-span-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground/50 uppercase">
                <ArrowUp className="h-3.5 w-3.5" aria-hidden /> Also at Vendelux
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {VENDELUX_ALSO[FIELDS[field].label].map((v) => (
                  <Link key={v.slug} href={`/work/vendelux?project=${v.slug}`} className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-2.5 transition-colors hover:border-foreground/25 motion-safe:animate-in motion-safe:fade-in">
                    <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border/50 bg-white">
                      <Image src={`/images/vendelux/thumbs/${v.slug}.jpg`} alt={`${v.title} preview`} fill sizes="64px" className="object-cover object-left-top" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-foreground group-hover:underline">{v.title}</span>
                      <span className="block text-xs text-[#4a0e4e] dark:text-[#d9a6dd]">{v.why}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {field !== 0 && (
            <div style={{ order: 998 }} className="flex items-center sm:col-span-2 lg:col-span-3">
              <button type="button" onClick={() => pick(0)} className="text-sm text-foreground/60 underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground">
                Show me featured work
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export { projects }
