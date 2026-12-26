import s from "./pio.module.css"

const COLORS: { hex: string; name: string; dark?: boolean }[] = [
  { hex: "#f3f2ea", name: "Sand surface" },
  { hex: "#e9f2ea", name: "Mint surface" },
  { hex: "#ffffff", name: "Card" },
  { hex: "#e8e7d7", name: "Tile" },
  { hex: "#becb50", name: "Lime action" },
  { hex: "#fcf9a1", name: "Highlight" },
  { hex: "#071509", name: "Forest", dark: true },
  { hex: "#5a5848", name: "Ink muted", dark: true },
  { hex: "#aa4962", name: "Alert", dark: true },
]

const RULES = [
  ["Lime", "marks the one action that moves you forward. One per screen."],
  ["Forest", "carries the ReLeaf record: rails, handover tickets, toggles."],
  ["Highlight", "holds earned value: points and garment facts."],
  ["Mint", "switches on for passport, chain and care, the screens of fact."],
]

const TYPE: { name: string; spec: string; size: number; weight: number; sample: string }[] = [
  { name: "Page title", spec: "36 / 46 · 550", size: 36, weight: 550, sample: "Find its next chapter" },
  { name: "Price", spec: "32 / 36 · 600", size: 32, weight: 600, sample: "$24" },
  { name: "Section", spec: "30 / 36 · 450", size: 30, weight: 450, sample: "Material and care" },
  { name: "Label", spec: "16 / 20 · 600", size: 16, weight: 600, sample: "Everyday sweater" },
  { name: "Body", spec: "16 / 22 · 500", size: 16, weight: 500, sample: "Two people have worn this since 2023." },
  { name: "Caption", spec: "14 / 18 · 500", size: 14, weight: 500, sample: "M, Good, Wool" },
]

const SIZES: [number, string][] = [
  [52, "Chip"],
  [62, "Control"],
  [67, "Main button"],
  [86, "Scan button"],
]

export default function PassitOnDesignSystem() {
  return (
    <section className="space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="cs-eyebrow">Design system</p>
        <h2 className="cs-h2">Design system built on the ReLeaf record</h2>
        <p className="cs-body text-foreground/60">
          I started from the ReLeaf record, the part testers cared about, and gave it its own color, type and shape. Everything else stays quiet.
        </p>
      </div>

      <div data-mock className={`${s.sys} space-y-5 rounded-[32px] bg-[#dcd6c9] p-4 sm:p-6`}>
        {/* Color */}
        <div className="rounded-[26px] bg-[#f3f2ea] p-5 sm:p-7">
          <p className="m-0 text-[12px] font-semibold tracking-[0.12em] text-[#5a5848] uppercase">Color</p>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-9">
            {COLORS.map((c) => (
              <div key={c.hex}>
                <div className="aspect-square rounded-[18px] ring-1 ring-black/5" style={{ background: c.hex }} />
                <p className="m-0 mt-2 text-[13px] font-semibold">{c.name}</p>
                <p className="m-0 text-[12px] text-[#5a5848]">{c.hex}</p>
              </div>
            ))}
          </div>
          <ul className="mt-6 grid gap-x-8 gap-y-2 text-[14px] sm:grid-cols-2">
            {RULES.map(([k, v]) => (
              <li key={k}>
                <b className="font-semibold">{k}</b> <span className="text-[#5a5848]">{v}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          {/* Type */}
          <div className="rounded-[26px] bg-[#f3f2ea] p-5 sm:p-7">
            <p className="m-0 text-[12px] font-semibold tracking-[0.12em] text-[#5a5848] uppercase">Type · Urbanist + Newsreader</p>
            <div className="mt-4 divide-y divide-[#e2e0d3]">
              {TYPE.map((t) => (
                <div key={t.name} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="min-w-0 truncate" style={{ fontSize: t.size * 0.8, fontWeight: t.weight, lineHeight: 1.2 }}>
                    {t.sample}
                  </span>
                  <span className="flex-none text-right text-[12px] text-[#5a5848]">
                    {t.name}
                    <br />
                    {t.spec}
                  </span>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className={`${s.mem} text-[22px] leading-tight`}>“Lived in this during finals.”</span>
                <span className="flex-none text-right text-[12px] text-[#5a5848]">
                  Memory
                  <br />
                  Newsreader italic
                </span>
              </div>
            </div>
            <p className="m-0 mt-3 text-[14px] text-[#5a5848]">Only owners’ own words get the serif, so a memory never reads like UI.</p>
          </div>

          {/* Shape + size */}
          <div className="space-y-5">
            <div className="rounded-[26px] bg-[#f3f2ea] p-5 sm:p-7">
              <p className="m-0 text-[12px] font-semibold tracking-[0.12em] text-[#5a5848] uppercase">Tap targets</p>
              <div className="mt-4 flex items-end gap-3">
                {SIZES.map(([px, n]) => (
                  <div key={n} className="flex flex-col items-center gap-2">
                    <span className="grid place-items-center rounded-full bg-white text-[12px] font-semibold" style={{ width: px * 0.85, height: px * 0.85 }}>
                      {px}
                    </span>
                    <span className="text-[12px] text-[#5a5848]">{n}</span>
                  </div>
                ))}
              </div>
              <p className="m-0 mt-4 text-[14px] text-[#5a5848]">Nothing under 52px. You scan a tag with one hand while the other holds the garment.</p>
            </div>
            <div className="rounded-[26px] bg-[#f3f2ea] p-5 sm:p-7">
              <p className="m-0 text-[12px] font-semibold tracking-[0.12em] text-[#5a5848] uppercase">Radius</p>
              <div className="mt-4 flex items-end gap-3">
                {[
                  [28, "Tile"],
                  [36, "Card"],
                  [56, "Screen"],
                ].map(([r, n]) => (
                  <div key={n} className="flex flex-col items-center gap-2">
                    <span className="block h-14 w-16 bg-white" style={{ borderRadius: `${(r as number) * 0.5}px` }} />
                    <span className="text-[12px] text-[#5a5848]">
                      {n} {r}
                    </span>
                  </div>
                ))}
                <div className="flex flex-col items-center gap-2">
                  <span className="block h-14 w-16 rounded-full bg-white" />
                  <span className="text-[12px] text-[#5a5848]">Pill</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Components */}
        <div className="rounded-[26px] bg-[#f3f2ea] p-5 sm:p-7">
          <p className="m-0 text-[12px] font-semibold tracking-[0.12em] text-[#5a5848] uppercase">Components</p>
          <div className="mt-5 grid gap-6 md:grid-cols-[1fr_1fr_1.1fr] md:items-center">
            <div className="flex flex-col items-start gap-3">
              <span className={`${s.btn} ${s.primary} h-[54px] px-9 text-[15px]`}>Request</span>
              <span className={`${s.btn} ${s.dark} h-[54px] px-9 text-[15px]`}>Enter garment ID</span>
              <span className={`${s.btn} ${s.quiet} h-[44px] px-6 text-[14px]`}>Browse first</span>
            </div>
            <div className="flex flex-col items-start gap-3">
              <div className="flex gap-1.5">
                <span className={s.chip}>XS</span>
                <span className={`${s.chip} ${s.chipOn}`}>M</span>
                <span className={s.chip}>L</span>
              </div>
              <span className={s.seg}>
                <span className={s.on}>Sell</span>
                <span>Swap</span>
                <span>Gift</span>
              </span>
              <div className="flex items-center gap-3 text-[13px] font-semibold">
                <span className={s.toggle} /> Dates on
                <span className={`${s.toggle} ${s.toggleOff}`} /> Name off
              </div>
            </div>
            <div className={s.ticket}>
              <span className={s.rail}>RELEAF</span>
              <div>
                <div className="flex items-baseline justify-between px-4 pt-4">
                  <span className="text-[20px] font-semibold">Emma</span>
                  <span className="text-[20px] font-semibold">You</span>
                </div>
                <div className="flex justify-between px-4 text-[12px] text-[#5a5848]">
                  <span>Current owner</span>
                  <span>Next owner</span>
                </div>
                <div className="mt-3 grid grid-cols-3 bg-[#fcf9a1] px-4 py-2.5 text-[12px]">
                  <span>
                    <span className="block text-[#5f671d]">Garment</span>
                    <b className="text-[15px]">#0248</b>
                  </span>
                  <span>
                    <span className="block text-[#5f671d]">Size</span>
                    <b className="text-[15px]">M</b>
                  </span>
                  <span>
                    <span className="block text-[#5f671d]">Condition</span>
                    <b className="text-[15px]">Good</b>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <p className="m-0 mt-5 text-[14px] text-[#5a5848]">The handover ticket borrows from a boarding pass: who holds the garment now, who gets it next, and the facts that travel with it.</p>
        </div>
      </div>
    </section>
  )
}
