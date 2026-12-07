"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Eye, Hand, Mic } from "lucide-react"
import { cn } from "@/lib/utils"

/** Along's own colours, so the XR story reads as part of the same product. */
const BUTTER = "#f7dc6f"
const PURPLE = "#5b3fe0"
export const EXPERIENCE_URL = "/along-xr/experience"
/** Set this to the demo video's path (for example "/videos/along-xr-demo.mp4") once it's added. */
const DEMO_VIDEO: string | null = null

const IMG = (n: string) => `/images/along-xr/${n}.webp`

function Chapter({ n, title, children, id }: { n: string; title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-28 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="cs-eyebrow">{n}</p>
        <h2 className="text-2xl font-medium tracking-tight text-balance sm:text-3xl">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("max-w-[60ch] space-y-4 text-base leading-relaxed text-foreground/75", className)}>{children}</div>
}

function Frame({ src, alt, w = 1440, h = 900, caption, className, priority }: { src: string; alt: string; w?: number; h?: number; caption?: React.ReactNode; className?: string; priority?: boolean }) {
  return (
    <figure className={cn("m-0 space-y-2", className)}>
      <div className="overflow-hidden rounded-2xl border border-border/50 bg-neutral-900">
        <Image src={src} alt={alt} width={w} height={h} priority={priority} className="h-auto w-full" sizes="(min-width: 1100px) 1000px, 100vw" />
      </div>
      {caption && <figcaption className="cs-caption">{caption}</figcaption>}
    </figure>
  )
}

function Phone({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[2rem] border-[6px] border-neutral-900 bg-white shadow-sm", className)}>
      <Image src={src} alt={alt} width={390} height={844} className="h-auto w-full" sizes="260px" />
    </div>
  )
}

export function ExperienceCTA({ className }: { className?: string }) {
  return (
    <a href={EXPERIENCE_URL} target="_blank" rel="noreferrer" className={cn("inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-neutral-900 transition-transform hover:-translate-y-0.5", className)} style={{ background: BUTTER }}>
      Experience Along XR <ArrowUpRight className="h-4 w-4" aria-hidden />
    </a>
  )
}

/* 04: drag between the ordinary walk and the quiet crossing */
function QuietCompare() {
  const [v, setV] = useState(50)
  return (
    <figure className="m-0 space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border/50 bg-neutral-900 select-none">
        <Image src={IMG("street-normal")} alt="Walking toward the crossing: route chevrons, Lolo and the journey card visible" fill className="object-cover" sizes="(min-width: 1100px) 1000px, 100vw" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${v}%)` }}>
          <Image src={IMG("street-quiet")} alt="At the crossing: every element hidden, including Lolo" fill className="object-cover" sizes="(min-width: 1100px) 1000px, 100vw" />
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90" style={{ left: `${v}%` }} />
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white">Walking</span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white">Crossing: quiet</span>
        <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Compare the normal walk with quiet mode" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <figcaption className="cs-caption">Drag to compare. Quiet mode is a scripted moment in the prototype, a conceptual interaction pattern. It is not a validated pedestrian safety system.</figcaption>
    </figure>
  )
}

const INPUTS = [
  { icon: Eye, input: "Gaze", meaning: "Curiosity", sim: "Your pointer stands in for your eyes" },
  { icon: Mic, input: "Voice", meaning: "Intention", sim: "Say or type “yes”, “skip”, a mood or a sidequest" },
  { icon: Hand, input: "Temple tap", meaning: "Decision", sim: "Click or Space" },
]

const WALK = [
  { src: "checkin", label: "Set an intention" },
  { src: "sidequests", label: "Discover something" },
  { src: "at-stop", label: "Decide to go" },
  { src: "capture", label: "Keep a moment" },
  { src: "street-quiet", label: "Look back up" },
]

export function AlongXRStory() {
  return (
    <div className="space-y-28">
      {/* Opening */}
      <header className="space-y-8">
        <div className="max-w-3xl space-y-4">
          <p className="cs-eyebrow">Along XR · Independent exploration · Spatial computing · 2026</p>
          <h1 className="text-4xl font-medium tracking-tight text-balance sm:text-5xl">Along, beyond the screen.</h1>
          <p className="max-w-[56ch] text-lg leading-relaxed text-foreground/70">An AR eyewear concept I explored on my own after our team&rsquo;s designathon project ended. Same walk, same Lolo, no phone in your hand.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ExperienceCTA />
          <Link href="/work/along" className="inline-flex items-center gap-1.5 text-sm text-foreground/60 underline decoration-foreground/20 underline-offset-4 hover:text-foreground">
            Read the original team case study <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
        <figure className="m-0 space-y-2">
          <div className="overflow-hidden rounded-2xl border border-border/50 bg-neutral-900">
            <video src="/videos/along-xr-lolo.mp4" poster={IMG("lolo-hello")} autoPlay muted loop playsInline preload="metadata" className="block aspect-[8/5] w-full object-cover" aria-label="Along switches on, the street comes into focus, Lolo wakes and says good morning, then a mood is picked" />
          </div>
          <figcaption className="cs-caption">Recorded in the browser prototype: Along switches on, Lolo wakes up, then I pick today&rsquo;s mood.</figcaption>
        </figure>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border/60 pt-5 text-sm sm:grid-cols-4">
          {[
            ["Role", "Solo, independent"],
            ["Built on", "Along, a designathon team project"],
            ["Medium", "AR eyewear concept"],
            ["Prototype", "Browser simulation"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="cs-eyebrow mb-1">{k}</dt>
              <dd className="m-0 text-foreground/80">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <Chapter n="01" title="Something about Along stayed with me.">
        <div className="grid items-start gap-10 md:grid-cols-[1fr_260px]">
          <Prose>
            <p>Along began as a designathon project responding to the prompt &ldquo;The Journey Matters.&rdquo; Our team explored how everyday solo walks could feel more meaningful through spontaneous discoveries, personalized sidequests, and a playful companion named Lolo.</p>
            <p>The designathon ended. I kept coming back to it.</p>
            <p>I couldn&rsquo;t shake a contradiction in our own solution. We designed a product that asks people to pay more attention to their surroundings, and then asked them to look at their phones to use it.</p>
            <p className="text-foreground">Was the screen itself limiting the experience we wanted to create?</p>
          </Prose>
          <figure className="m-0 mx-auto w-full max-w-[260px] space-y-2">
            <Phone src="/images/along/walking-nav.webp" alt="The original Along app mid-walk: turn-by-turn directions, a sidequest pin and Lolo on a map" />
            <figcaption className="cs-caption text-center">The original Along, mid-walk. The street is on the screen, not in front of you.</figcaption>
          </figure>
        </div>
      </Chapter>

      <Chapter n="02" title="What if looking up was the interface?">
        <Prose>
          <p>Instead of asking how to improve the mobile interface, I started asking whether we needed one at all.</p>
          <p>What if navigation lived in the street? What if discoveries appeared where they actually are? What if Lolo walked beside you instead of living in your pocket?</p>
          <p>Those questions became Along XR. I kept the product exactly the same, screen for screen, and changed only the medium.</p>
        </Prose>
        <div className="grid items-end gap-4 md:grid-cols-[200px_auto_1fr]">
          <figure className="m-0 mx-auto w-full max-w-[200px] space-y-2">
            <Phone src="/images/along/check-in.webp" alt="The Along app's daily check-in screen" />
            <figcaption className="cs-caption text-center">On the phone</figcaption>
          </figure>
          <ArrowRight className="mx-auto hidden h-5 w-5 self-center text-foreground/30 md:block" aria-hidden />
          <Frame src={IMG("checkin")} alt="The same daily check-in as a panel floating in a Venice street, with Lolo beside it" caption="The same check-in, world-locked where you looked, so you can see the street past it." />
        </div>
      </Chapter>

      <Chapter n="03" title="A new medium needed a new interaction language.">
        <Prose>
          <p>My first instinct was to translate mobile taps into the glasses. But dropping phone UI into someone&rsquo;s field of view keeps the same limits, just closer to their eyes.</p>
          <p>So I gave each input one job.</p>
        </Prose>
        <div className="divide-y divide-border/60 border-y border-border/60">
          {INPUTS.map(({ icon: Icon, input, meaning, sim }) => (
            <div key={input} className="grid items-center gap-2 py-4 sm:grid-cols-[180px_160px_1fr]">
              <span className="flex items-center gap-2.5 text-base font-medium">
                <Icon className="h-4 w-4" style={{ color: PURPLE }} aria-hidden /> {input}
              </span>
              <span className="text-sm text-foreground/60">
                expresses <b className="font-semibold text-foreground">{meaning.toLowerCase()}</b>
              </span>
              <span className="text-xs text-foreground/50">In the browser: {sim}</span>
            </div>
          ))}
        </div>
        <Prose>
          <p className="text-foreground">Looking at something doesn&rsquo;t mean you want it.</p>
          <p>Gaze never confirms anything. When your eyes rest on a pin, a small ring fills to show it noticed. Only a tap commits. Attention stays free, and the decision stays yours.</p>
        </Prose>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["gaze-1-notice", "Notice", "A sidequest is pinned to the real bookshop."],
            ["gaze-2-look", "Look", "Your gaze rests on it. Nothing happens yet."],
            ["gaze-3-tap", "Tap", "A temple tap adds it. It also shows up in the list."],
          ].map(([src, t, c], i) => (
            <figure key={src} className="m-0 space-y-2">
              <div className="relative aspect-[64/44] overflow-hidden rounded-2xl border border-border/50 bg-neutral-900">
                <Image src={IMG(src)} alt={`${t}: ${c}`} fill className="object-cover" sizes="(min-width: 900px) 340px, 100vw" />
              </div>
              <figcaption className="text-sm">
                <span className="mr-2 font-semibold" style={{ color: PURPLE }}>
                  0{i + 1} {t}
                </span>
                <span className="text-foreground/60">{c}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Chapter>

      <Chapter n="04" title="Then the interface became a possible distraction.">
        <Prose>
          <p>On a phone, the interface waits in your pocket. In glasses, it shares your view of the street.</p>
          <p>So I started asking not only what should appear, but when it should disappear. A route cue helps on a quiet sidewalk. A playful animation does not help at a crossing.</p>
        </Prose>
        <QuietCompare />
        <ol className="grid gap-x-8 gap-y-4 border-t border-border/60 pt-6 sm:grid-cols-3">
          {["Keep the center of your view for the street.", "Show information only when it's relevant to where you are.", "Hide what isn't essential when the street needs your attention."].map((p, i) => (
            <li key={p} className="space-y-1">
              <span className="text-2xl font-medium" style={{ color: PURPLE }}>
                {i + 1}
              </span>
              <p className="text-sm text-foreground/75">{p}</p>
            </li>
          ))}
        </ol>
        <Prose>
          <p>The goal was never more engagement with the interface. It was an interface that knows how present to be.</p>
        </Prose>
      </Chapter>

      <Chapter n="05" title="Could Lolo be more than a mascot?">
        <Prose>
          <p>In the app, Lolo lived inside the screen. I wondered what changes when he lives in your surroundings instead.</p>
          <p>Scale, movement and placement stopped being styling choices and became interaction design. Lolo had to invite discovery without becoming one more notification.</p>
        </Prose>
        <div className="grid items-end gap-4 md:grid-cols-[180px_1fr]">
          <figure className="m-0 mx-auto w-full max-w-[180px] space-y-2">
            <Phone src="/images/along/lolo-grew.webp" alt="2D Lolo in the app celebrating his round glasses" />
            <figcaption className="cs-caption text-center">2D, in the app</figcaption>
          </figure>
          <Frame src={IMG("lolo-grew")} alt="3D Lolo in Berlin wearing his new round glasses beside the Adventure complete card" caption="3D, in the street: same growth moment, same glasses." />
        </div>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {[
            ["Follows lazily", "Floats beside you and catches up as you walk."],
            ["Looks where you look", "His eyes turn toward discoveries, or follow your gaze."],
            ["Wakes after the world", "He appears only once the street is in focus."],
            ["Celebrates growth", "A spin and confetti when a stop earns a trait."],
            ["Wears what you earn", "Three vintage stops, round glasses."],
            ["Steps back at crossings", "He hides with everything else."],
          ].map(([t, d]) => (
            <p key={t} className="text-sm text-foreground/70">
              <b className="font-semibold text-foreground">{t}.</b> {d}
            </p>
          ))}
        </div>
        <p className="text-lg font-medium text-balance">Lolo should invite discovery, not demand attention.</p>
      </Chapter>

      <Chapter n="06" title="Would someone actually want to wear this?">
        <Prose>
          <p>Along is for ordinary moments, so the hardware couldn&rsquo;t look like a gadget announcing itself. I explored approachable eyewear that could sit inside someone&rsquo;s personal style.</p>
          <p>Along&rsquo;s butter yellow carried into the frame as a translucent, soft material, with the concept hardware kept quiet in the temples.</p>
        </Prose>
        <figure className="m-0 space-y-2">
          <div className="overflow-hidden rounded-2xl border border-border/50 bg-[#a59d94]">
            <Image src={IMG("eyewear")} alt="Along XR eyewear concept: translucent butter-yellow frames with small camera dots and an ALONG XR temple plate" width={2000} height={1116} className="h-auto w-full" sizes="(min-width: 1100px) 1000px, 100vw" />
          </div>
          <figcaption className="cs-caption">Concept render. The cameras and components are design elements, not engineered or manufactured hardware.</figcaption>
        </figure>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["activate-1-glasses", "Put on Along"],
            ["activate-2-world", "The world comes into focus first"],
            ["activate-3-lolo", "The interface and Lolo arrive last"],
          ].map(([src, c]) => (
            <figure key={src} className="m-0 space-y-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border/50 bg-neutral-900">
                <Image src={IMG(src)} alt={c} fill className="object-cover" sizes="(min-width: 900px) 330px, 100vw" />
              </div>
              <figcaption className="cs-caption">{c}</figcaption>
            </figure>
          ))}
        </div>
      </Chapter>

      <Chapter n="07" title="Bringing the questions together." id="experience">
        <Prose>
          <p>Isolated screens couldn&rsquo;t show any of this. So I built a browser simulation of an everyday walk: set an intention, discover something, decide whether to go, and give your attention back to the street.</p>
        </Prose>
        {DEMO_VIDEO ? (
          <div className="overflow-hidden rounded-2xl border border-border/50 bg-black">
            <video src={DEMO_VIDEO} controls playsInline preload="metadata" className="block w-full" aria-label="Along XR demo video" />
          </div>
        ) : null}
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {WALK.map((s, i) => (
            <figure key={s.src} className="m-0 w-[240px] shrink-0 snap-start space-y-2 sm:w-[200px] sm:shrink">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border/50 bg-neutral-900">
                <Image src={IMG(s.src)} alt={s.label} fill className="object-cover" sizes="240px" />
              </div>
              <figcaption className="text-xs">
                <span className="mr-1.5 font-semibold text-foreground/40">{i + 1}</span>
                {s.label}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between" style={{ background: BUTTER }}>
          <div className="space-y-1 text-neutral-900">
            <p className="text-lg font-semibold">Walk it yourself.</p>
            <p className="text-sm text-neutral-800">Your pointer stands in for gaze, click or Space for a temple tap, and the arrow keys for walking. Works best on a laptop.</p>
          </div>
          <a href={EXPERIENCE_URL} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 py-3 text-sm font-semibold text-white">
            Experience Along XR <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </Chapter>

      <Chapter n="08" title="Designing for less interaction.">
        <Prose>
          <p>I started with a question about how emerging technology could make everyday walks more engaging.</p>
          <p>I ended with a different one: how can technology enrich an experience while asking less of the person in it?</p>
          <p>Along XR is where I&rsquo;m exploring that, with interfaces that are contextual, intentional and respectful of attention.</p>
        </Prose>
        <div className="space-y-3 border-t border-border/60 pt-6">
          <p className="cs-eyebrow">If I keep going</p>
          <div className="flex flex-wrap gap-2">
            {["Real-world interaction comfort", "Accessibility across input methods", "Spatial legibility", "How people respond to a digital companion in public"].map((x) => (
              <span key={x} className="rounded-full border border-border/70 px-3 py-1.5 text-sm text-foreground/75">
                {x}
              </span>
            ))}
          </div>
        </div>
      </Chapter>
    </div>
  )
}
