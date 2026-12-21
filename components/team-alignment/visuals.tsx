import type { ReactNode } from "react"
import { ArrowDown } from "lucide-react"
import { Scaled } from "./scaled"

export type Note = { title: string; text: string }

/** A TaskMaster screen with numbered markers and a matching legend. */
export function Annotated({ width, children, notes }: { width: number; children: ReactNode; notes: Note[] }) {
  return (
    <figure className="m-0 space-y-6">
      <div className="rounded-3xl bg-[#efeee9] p-4 sm:p-8">
        <Scaled width={width} pins>
          {children}
        </Scaled>
      </div>
      <ol className="m-0 grid list-none gap-x-8 gap-y-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {notes.map((n, i) => (
          <li key={n.title} className="flex gap-3">
            <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-[#161616] text-xs font-semibold text-white">{i + 1}</span>
            <span>
              <span className="block text-[15px] font-semibold text-foreground">{n.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-foreground/65">{n.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

const panel = "rounded-3xl border border-[#e7e5dd] bg-[#f7f6f2]"

export function OwnershipGap() {
  const rows = [
    ["Product", "owns priority"],
    ["Design", "owns experience"],
    ["Engineering", "owns feasibility"],
  ]
  return (
    <div className={`${panel} grid gap-2.5 p-5 sm:p-6`} role="img" aria-label="Product owns priority, design owns experience, engineering owns feasibility. Who owns alignment? Unclear.">
      {rows.map(([who, what]) => (
        <div key={who} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5">
          <span className="font-semibold text-foreground">{who}</span>
          <span className="text-foreground/60">{what}</span>
        </div>
      ))}
      <div className="flex items-center justify-between rounded-2xl bg-[#161616] px-4 py-3.5 text-white">
        <span className="font-semibold">Alignment</span>
        <span className="text-white/70">Unclear</span>
      </div>
    </div>
  )
}

export function WhoKnows() {
  const cols = ["PM", "PD", "ENG", "USER"]
  const rows: [string, boolean[]][] = [
    ["Change tag color to gray", [true, true, false, true]],
    ["Migrate AI feature", [true, false, true, false]],
    ["Send customer invitations", [false, false, true, true]],
    ["Update tag variants", [false, true, true, true]],
  ]
  return (
    <figure className={`${panel} m-0 p-5 sm:p-8`}>
      <p className="text-lg font-semibold text-foreground">Who knows what?</p>
      <p className="mt-1 text-sm text-foreground/55">Illustrative reconstruction of my Vendelux experience</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[460px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-xs font-medium tracking-[0.08em] text-foreground/50 uppercase">Product change</th>
              {cols.map((c) => (
                <th key={c} className="w-[14%] pb-3 text-center text-xs font-medium tracking-[0.08em] text-foreground/50">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([t, k]) => (
              <tr key={t} className="border-b border-border/70 last:border-0">
                <td className="py-3.5 pr-4 text-[15px] text-foreground">{t}</td>
                {k.map((on, i) => (
                  <td key={i} className="py-3.5 text-center">
                    <span
                      aria-label={on ? "knows" : "does not know"}
                      className={on ? "inline-block h-4 w-4 rounded-full bg-[#161616]" : "inline-block h-4 w-4 rounded-full bg-[repeating-linear-gradient(135deg,#c9c6ba_0_1.5px,transparent_1.5px_4px)]"}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-5 text-xs text-foreground/55">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#161616]" /> Knows
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[repeating-linear-gradient(135deg,#c9c6ba_0_1.5px,transparent_1.5px_4px)]" /> Out of the loop
        </span>
      </div>
    </figure>
  )
}

function Node({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "soft" | "dark" }) {
  const t = tone === "dark" ? "bg-[#161616] text-white" : tone === "soft" ? "bg-white border border-[#e7e5dd]" : "text-foreground"
  return <span className={`inline-block rounded-xl px-4 py-2 text-[15px] font-medium ${t}`}>{children}</span>
}

export function IterationFlow() {
  const Down = () => <ArrowDown className="mx-auto h-4 w-4 text-foreground/40" aria-hidden />
  return (
    <div className="grid gap-4 sm:grid-cols-2" role="img" aria-label="Initial direction: product change, collaborative proposal, execution. Revised: product change splits into task or proposal, then execution.">
      <div className={`${panel} grid justify-items-center gap-3 p-6 text-center`}>
        <p className="cs-eyebrow">Initial direction</p>
        <Node>Product change</Node>
        <Down />
        <Node tone="soft">Collaborative proposal</Node>
        <Down />
        <Node>Execution</Node>
      </div>
      <div className={`${panel} grid justify-items-center gap-3 p-6 text-center`}>
        <p className="cs-eyebrow">Revised direction</p>
        <Node>Product change</Node>
        <svg viewBox="0 0 120 18" className="h-4 w-28 text-foreground/40" aria-hidden>
          <path d="M60 0V8M20 8H100M20 8V18M100 8V18" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="flex gap-3">
          <Node tone="dark">Task</Node>
          <Node tone="dark">Proposal</Node>
        </div>
        <Down />
        <Node>Execution</Node>
      </div>
    </div>
  )
}

export function TaskVsProposal() {
  const data = [
    {
      name: "Task",
      lead: "For routine changes when the scope is understood.",
      rows: [
        ["Example", "Update a subscription status tag"],
        ["What it needs", "An assignee and a due date"],
        ["Everyone else", "Affected teammates stay informed, without needing to approve"],
      ],
    },
    {
      name: "Proposal",
      lead: "For complex decisions that need cross-functional input.",
      rows: [
        ["Example", "Introduce subscription payment reminders"],
        ["What it needs", "A decision owner, input from the right teammates and a decision deadline"],
        ["Everyone else", "Each concern gets an owner, and the work commits only once concerns are resolved"],
      ],
    },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {data.map((d) => (
        <div key={d.name} className={`${panel} p-6`}>
          <span className="inline-block rounded-lg bg-[#161616] px-2.5 py-1 text-sm font-semibold text-white">{d.name}</span>
          <p className="mt-3 text-[17px] text-foreground">{d.lead}</p>
          <dl className="mt-4 m-0 divide-y divide-border/70 border-t border-border/70">
            {d.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 py-3">
                <dt className="pt-0.5 text-xs font-medium tracking-[0.08em] text-foreground/50 uppercase">{k}</dt>
                <dd className="m-0 text-[15px] text-foreground/80">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
