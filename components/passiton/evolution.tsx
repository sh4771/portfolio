import Image from "next/image"
import s from "./pio.module.css"

/** Greyscale wireframes of two core jobs: read the history, pass it on. */
function WirePassport() {
  return (
    <div className={`${s.wf} flex aspect-[390/844] flex-col overflow-hidden rounded-[18px]`}>
      <div className={s.wfBox} style={{ height: "36%", borderRadius: 0 }} />
      <div className="space-y-2 p-3">
        <div className={s.wfLine} style={{ width: "30%" }} />
        <div className={s.wfLine} style={{ width: "75%", height: 10 }} />
        <div className="space-y-1.5 border-l-2 border-[#a1a1aa] pl-2">
          <div className={s.wfLine} style={{ width: "85%" }} />
          <div className={s.wfLine} style={{ width: "40%" }} />
        </div>
        <div className="rounded-md border border-[#d4d4d8] p-2">
          <div className="flex items-center justify-between">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2.5 w-2.5 rounded-full border-2 border-[#a1a1aa]" />
            ))}
          </div>
          <div className="mt-1 h-px bg-[#a1a1aa]" />
        </div>
        <div className={s.wfLine} style={{ width: "55%" }} />
      </div>
      <div className="mt-auto flex items-center justify-between px-3 pb-3">
        <div className={s.wfLine} style={{ width: "22%", height: 10 }} />
        <div className={s.wfBox} style={{ width: "42%", height: 22, borderRadius: 999, background: "#a1a1aa" }} />
      </div>
    </div>
  )
}
function WirePass() {
  return (
    <div className={`${s.wf} flex aspect-[390/844] flex-col overflow-hidden rounded-[18px] p-3`}>
      <div className={s.wfLine} style={{ width: "45%", height: 9 }} />
      <div className="mt-3 flex items-center gap-2 rounded-md bg-white p-2">
        <div className={s.wfBox} style={{ width: 26, height: 26 }} />
        <div className={s.wfLine} style={{ width: "50%" }} />
      </div>
      <div className="mt-2 flex items-center justify-between rounded-md bg-white p-2">
        <span className="h-4 w-4 rounded-full border border-[#a1a1aa]" />
        <div className={s.wfLine} style={{ width: "28%", height: 12 }} />
        <span className="h-4 w-4 rounded-full border border-[#a1a1aa]" />
      </div>
      <div className="mt-3 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={s.wfBox} style={{ width: "26%", height: 14, borderRadius: 999, background: i === 1 ? "#a1a1aa" : undefined }} />
        ))}
      </div>
      <div className={`${s.wfBox} mt-3`} style={{ height: 40, background: "#fff", border: "1px solid #e4e4e7" }} />
      <div className={`${s.wfBox} mt-auto`} style={{ height: 22, borderRadius: 999, background: "#a1a1aa" }} />
    </div>
  )
}

type Stage = { tag: string; title: string; notes: string[]; shots: { src: string; alt: string; w: number; h: number }[] | "wire" }

const STAGES: Stage[] = [
  {
    tag: "01",
    title: "Wireframes",
    notes: ["Three jobs set the structure: find a piece, read its history, pass it on.", "The history sits above the price in every layout."],
    shots: "wire",
  },
  {
    tag: "02",
    title: "Course build",
    notes: ["Proved the NFC scan and material data on real tags.", "Health, carbon and care callouts competed on one screen."],
    shots: [
      { src: "/images/passiton-materials-chain.png", alt: "Course build materials screen", w: 417, h: 918 },
      { src: "/images/passiton-condition-listing.png", alt: "Course build condition screen", w: 417, h: 918 },
    ],
  },
  {
    tag: "03",
    title: "AI revisit",
    notes: ["Photo headers and a calmer type scale.", "Kept the course build’s information architecture."],
    shots: [
      { src: "/images/passiton-ai/materials.webp", alt: "AI revisit materials screen", w: 476, h: 896 },
      { src: "/images/passiton-ai/condition.webp", alt: "AI revisit condition screen", w: 480, h: 896 },
    ],
  },
  {
    tag: "04",
    title: "Final system",
    notes: ["One lime action per screen. Story before price.", "27 screens, from first scan to a confirmed handover."],
    shots: [
      { src: "/images/passiton-final/care.webp", alt: "Final material and care screen", w: 780, h: 1688 },
      { src: "/images/passiton-final/pass.webp", alt: "Final pass it on screen", w: 780, h: 1688 },
    ],
  },
]

export default function PassitOnEvolution() {
  return (
    <section className="space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="cs-eyebrow">Process</p>
        <h2 className="cs-h2">Wireframes to final in 4 rounds</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((st) => (
          <article key={st.tag} className="flex flex-col rounded-[28px] border border-border/60 bg-card p-5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-foreground/35">{st.tag}</span>
              <h3 className="cs-h3 m-0">{st.title}</h3>
            </div>
            <div className="mt-5 grid grid-cols-2 items-start gap-3" data-mock>
              {st.shots === "wire" ? (
                <>
                  <WirePassport />
                  <WirePass />
                </>
              ) : (
                st.shots.map((sh) => (
                  <div key={sh.src} className="aspect-[390/844] overflow-hidden rounded-[18px] bg-white ring-1 ring-black/5">
                    <Image src={sh.src} alt={sh.alt} width={sh.w} height={sh.h} className="h-full w-full object-cover object-top" />
                  </div>
                ))
              )}
            </div>
            <ul className="mt-5 space-y-2 text-sm text-foreground/65">
              {st.notes.map((n) => (
                <li key={n} className="flex gap-2">
                  <span aria-hidden className="mt-2 h-1 w-1 flex-none rounded-full bg-foreground/40" />
                  {n}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
