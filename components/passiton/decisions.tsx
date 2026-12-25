import Image from "next/image"

type Decision = {
  stat: string
  source: string
  hypothesis: string
  decision: string
  screens: [string, string][]
}

/** Each survey signal or test note, the bet it led to, and the screens that carry the bet. */
const DECISIONS: Decision[] = [
  {
    stat: "56%",
    source: "let clothes go because of size",
    hypothesis: "If fit shows up first, fewer pieces bounce back.",
    decision: "Onboarding asks one size question. Explore filters by your size and lists near sizes under “Close, but not quite.”",
    screens: [
      ["size", "Size step in onboarding"],
      ["filtering", "Explore filtered to size M with near sizes below"],
    ],
  },
  {
    stat: "63%",
    source: "keep clothes they no longer wear at home",
    hypothesis: "People hold on because letting go feels like work.",
    decision: "Passing a piece on takes three inputs: price, condition and an optional memory. The price starts at a fair number, so you never price from zero.",
    screens: [
      ["closet", "My closet"],
      ["pass", "Pass it on form"],
    ],
  },
  {
    stat: "v1 test",
    source: "testers leaned in when a garment’s story surfaced",
    hypothesis: "A visible history makes worn feel as wanted as new.",
    decision: "The passport opens with the last owner’s words and the ReLeaf chain. Price sits at the bottom.",
    screens: [
      ["passport", "Garment passport"],
      ["chain", "ReLeaf chain of owners"],
    ],
  },
  {
    stat: "35%",
    source: "sell clothes, and 35% throw them away",
    hypothesis: "Selling stalls in back-and-forth chat.",
    decision: "A request carries the price or swap up front. Low offers get a counter at the midpoint. Ownership moves only after the receiver confirms the handover.",
    screens: [
      ["request", "Make an offer"],
      ["transfer", "Confirm the handover"],
    ],
  },
  {
    stat: "Principle",
    source: "a public history must never expose a person",
    hypothesis: "People share more when they choose what follows the garment.",
    decision: "Future owners see dates by default. Your name and memories stay hidden until you turn them on.",
    screens: [
      ["share", "Privacy step in onboarding"],
      ["privacy", "Privacy settings"],
    ],
  },
  {
    stat: "Principle",
    source: "a tag scan opens the story before any sign-up",
    hypothesis: "An account wall at the tag loses the curious browser.",
    decision: "Guests browse and scan freely. The join sheet appears only when you request, list or save.",
    screens: [
      ["tag", "Welcome slide: every tag opens a passport"],
      ["scan", "Scan screen"],
    ],
  },
]

export default function PassitOnDecisions() {
  return (
    <section className="space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="cs-eyebrow">Hypotheses to decisions</p>
        <h2 className="cs-h2">6 bets, each tied to a signal</h2>
        <p className="cs-body text-foreground/60">Four come from the 50-person survey and the v1 test. Two are principles I held the design to.</p>
      </div>

      <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-2 xl:grid-cols-3">
        {DECISIONS.map((d, i) => (
          <li key={d.decision} className="flex flex-col rounded-[28px] border border-border/60 bg-card p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-4">
              <p className="m-0 text-3xl font-light tracking-tight">{d.stat}</p>
              <span className="font-mono text-xs text-foreground/35">0{i + 1}</span>
            </div>
            <p className="m-0 mt-1 text-sm text-foreground/55">{d.source}</p>
            <dl className="m-0 mt-5 flex-1 space-y-3">
              <div>
                <dt className="text-xs font-semibold tracking-[0.12em] text-foreground/40 uppercase">Bet</dt>
                <dd className="m-0 mt-1 cs-body font-medium">{d.hypothesis}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.12em] text-foreground/40 uppercase">Decision</dt>
                <dd className="m-0 mt-1 text-sm leading-relaxed text-foreground/70">{d.decision}</dd>
              </div>
            </dl>
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-[22px] bg-[#ece9df] p-3 pt-3 sm:p-4" >
              {d.screens.map(([sc, alt]) => (
                <div key={sc} className="overflow-hidden rounded-[16px] bg-white shadow-[0_12px_28px_-18px_rgba(20,30,20,0.45)] ring-1 ring-black/5">
                  <Image src={`/images/passiton-final/${sc}.webp`} alt={alt} width={780} height={1688} sizes="(min-width:1280px) 180px, (min-width:768px) 25vw, 45vw" className="h-auto w-full" />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
