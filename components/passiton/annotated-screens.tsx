import Image from "next/image"

type Note = { b: [number, number, number, number]; side: "l" | "r"; text: string }
type Screen = { src: string; title: string; job: string; notes: Note[] }

/** b = [x, y, width, height] of the highlighted area, as fractions of the 390 × 844 screen. */
const SCREENS: Screen[] = [
  {
    src: "explore",
    title: "Explore",
    job: "Find a piece with a past",
    notes: [
      { b: [0.05, 0.168, 0.6, 0.042], side: "l", text: "Buy, Swap and Gift up front. Price is one way in, not the only one." },
      { b: [0.05, 0.822, 0.9, 0.027], side: "l", text: "Every card shows how many owners came before." },
      { b: [0.06, 0.105, 0.88, 0.05], side: "r", text: "Search by name or by the 4-digit ID on the tag." },
      { b: [0.43, 0.236, 0.5, 0.094], side: "r", text: "The featured piece leads with an owner’s words, not a discount." },
      { b: [0.42, 0.914, 0.16, 0.06], side: "r", text: "Scan sits at the center of the tab bar." },
    ],
  },
  {
    src: "passport",
    title: "Passport",
    job: "Read the garment before the price",
    notes: [
      { b: [0.05, 0.506, 0.68, 0.042], side: "l", text: "The last owner’s memory, set in serif." },
      { b: [0.05, 0.778, 0.9, 0.06], side: "l", text: "Material and care, one tap away." },
      { b: [0.66, 0.648, 0.15, 0.066], side: "r", text: "The chain ends on “You?”, an open seat." },
      { b: [0.05, 0.886, 0.9, 0.09], side: "r", text: "Price and the one lime action sit last." },
    ],
  },
  {
    src: "chain",
    title: "ReLeaf chain",
    job: "See every owner in order",
    notes: [
      { b: [0.05, 0.553, 0.9, 0.048], side: "l", text: "Current owner first, newest at the top." },
      { b: [0.05, 0.838, 0.9, 0.046], side: "l", text: "The record lists confirmed handovers only." },
      { b: [0.05, 0.6, 0.6, 0.054], side: "r", text: "Each chapter keeps its owner’s words." },
      { b: [0.03, 0.891, 0.94, 0.074], side: "r", text: "One action: start the next chapter." },
    ],
  },
  {
    src: "pass",
    title: "Pass it on",
    job: "List a piece in three inputs",
    notes: [
      { b: [0.05, 0.514, 0.62, 0.066], side: "l", text: "Condition in one tap." },
      { b: [0.05, 0.62, 0.9, 0.134], side: "l", text: "An optional memory travels with the garment." },
      { b: [0.44, 0.06, 0.5, 0.06], side: "r", text: "Sell, swap or gift. One switch." },
      { b: [0.05, 0.353, 0.9, 0.104], side: "r", text: "The price starts at a fair number. Nudge with − and +." },
      { b: [0.76, 0.763, 0.19, 0.054], side: "r", text: "Your name stays off unless you share." },
    ],
  },
  {
    src: "transfer",
    title: "Handover",
    job: "Move ownership safely",
    notes: [
      { b: [0.05, 0.222, 0.19, 0.29], side: "l", text: "A ReLeaf rail, borrowed from a boarding pass." },
      { b: [0.05, 0.531, 0.9, 0.164], side: "l", text: "Two steps. Both sides confirm." },
      { b: [0.24, 0.245, 0.71, 0.066], side: "r", text: "Who holds it now, who gets it next." },
      { b: [0.24, 0.418, 0.71, 0.094], side: "r", text: "Facts that travel: ID, size, condition." },
      { b: [0.05, 0.888, 0.9, 0.08], side: "r", text: "Ownership moves only on confirm." },
    ],
  },
]

const W = 260 // phone width on desktop, px
const GAP = 28 // space between phone edge and label

function Pin({ n }: { n: number }) {
  return (
    <span className="grid h-5 w-5 flex-none place-items-center rounded-full bg-[#071509] text-[10px] font-semibold text-white ring-2 ring-white">{n}</span>
  )
}

function Annotated({ s }: { s: Screen }) {
  const H = (W * 844) / 390
  const ordered = [...s.notes].sort((a, b) => (a.side === b.side ? a.b[1] - b.b[1] : a.side === "l" ? -1 : 1))
  return (
    <figure>
      <figcaption className="mb-6 text-center">
        <p className="m-0 cs-h3">{s.title}</p>
        <p className="m-0 mt-1 text-sm text-foreground/55">{s.job}</p>
      </figcaption>

      {/* desktop: outlined areas, leader lines out to labels on both sides */}
      <div className="relative mx-auto hidden md:block" style={{ height: H }}>
        <div className="absolute top-0" style={{ width: W, height: H, left: `calc(50% - ${W / 2}px)` }}>
          <div className="h-full w-full overflow-hidden rounded-[30px] bg-white shadow-[0_24px_60px_-28px_rgba(20,30,20,0.5)] ring-1 ring-black/5">
            <Image src={`/images/passiton-final/${s.src}.webp`} alt={`${s.title} screen`} width={780} height={1688} className="block h-auto w-full" />
          </div>
          {ordered.map((nt, i) => {
            const [x, y, w, h] = nt.b
            return (
              <span
                key={i}
                aria-hidden
                className="absolute rounded-[10px] border-[1.5px] border-[#071509]"
                style={{ left: x * W - 2, top: y * H - 2, width: w * W + 4, height: h * H + 4 }}
              >
                <span className={`absolute top-1/2 -translate-y-1/2 ${nt.side === "l" ? "-left-2.5" : "-right-2.5"}`}>
                  <Pin n={i + 1} />
                </span>
              </span>
            )
          })}
        </div>
        {ordered.map((nt, i) => {
          const [x, y, w, h] = nt.b
          const top = (y + h / 2) * H
          const edge = nt.side === "l" ? x * W - 2 : (x + w) * W + 2
          const line =
            nt.side === "l"
              ? { left: `calc(50% - ${W / 2 + GAP}px)`, width: GAP + edge }
              : { left: `calc(50% - ${W / 2}px + ${edge}px)`, width: W - edge + GAP }
          return (
            <div key={i}>
              <span aria-hidden className="absolute h-[1.5px] bg-[#071509]" style={{ top, ...line }} />
              <span aria-hidden className="absolute h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#071509]" style={{ top: top + 0.75, ...(nt.side === "l" ? { left: `calc(50% - ${W / 2 + GAP + 3}px)` } : { left: `calc(50% + ${W / 2 + GAP - 3}px)` }) }} />
              <p
                className={`absolute m-0 w-[230px] -translate-y-1/2 text-[15px] leading-snug text-foreground/80 ${nt.side === "l" ? "text-right" : "text-left"}`}
                style={nt.side === "l" ? { top, right: `calc(50% + ${W / 2 + GAP + 12}px)` } : { top, left: `calc(50% + ${W / 2 + GAP + 12}px)` }}
              >
                {nt.text}
              </p>
            </div>
          )
        })}
      </div>

      {/* mobile: numbered outlines on the screen, list below */}
      <div className="md:hidden">
        <div className="relative mx-auto w-[220px]">
          <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_20px_50px_-26px_rgba(20,30,20,0.5)] ring-1 ring-black/5">
            <Image src={`/images/passiton-final/${s.src}.webp`} alt={`${s.title} screen`} width={780} height={1688} className="block h-auto w-full" />
          </div>
          {ordered.map((nt, i) => {
            const [x, y, w, h] = nt.b
            return (
              <span key={i} aria-hidden className="absolute rounded-[8px] border-[1.5px] border-[#071509]" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}>
                <span className="absolute -top-2.5 -left-2.5">
                  <Pin n={i + 1} />
                </span>
              </span>
            )
          })}
        </div>
        <ol className="m-0 mt-5 list-none space-y-2.5 p-0">
          {ordered.map((nt, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-snug text-foreground/80">
              <Pin n={i + 1} />
              <span>{nt.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  )
}

export default function PassitOnAnnotatedScreens() {
  return (
    <section className="space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="cs-eyebrow">Design decisions</p>
        <h2 className="cs-h2">Design decisions, screen by screen</h2>
      </div>
      <div className="space-y-20 rounded-[32px] bg-[#f3f2ea] px-5 py-12 md:py-16">
        {SCREENS.map((s) => (
          <Annotated key={s.src} s={s} />
        ))}
      </div>
    </section>
  )
}
