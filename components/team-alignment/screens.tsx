import type { ReactNode } from "react"
import {
  Bell,
  ChevronDown,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  CircleDot,
  Clock,
  FileText,
  GitPullRequestArrow,
  Home,
  Link2,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react"
import s from "./tm.module.css"

/** Join CSS-module class names: c("btn dark") */
const c = (...names: (string | false | undefined)[]) =>
  names
    .filter(Boolean)
    .flatMap((n) => (n as string).split(" "))
    .map((k) => s[k] ?? k)
    .join(" ")

export const UI_FONT = "var(--font-tm), Outfit, Manrope, system-ui, sans-serif"

export function PetalT({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <path fill="currentColor" d="M23 15Q14 4 3 15Q14 26 23 15Z M25 15Q34 4 45 15Q34 26 25 15Z M24 18Q35 32 24 46Q13 32 24 18Z" />
    </svg>
  )
}

const PEOPLE: Record<string, string> = {
  "Violet Hyun": "#161616",
  "Sam Okafor": "#4a4944",
  "Jordan Lee": "#7a786f",
  "Priya Raman": "#5f5d57",
  "Leo Martins": "#8e8c83",
  "Dana Kim": "#3a3935",
}
function Av({ name, sm }: { name: string; sm?: boolean }) {
  const ini = name
    .split(" ")
    .map((p) => p[0])
    .join("")
  return (
    <span className={c("av", sm && "sm")} style={{ background: PEOPLE[name] ?? "#77767e" }}>
      {ini}
    </span>
  )
}

function Window({ url, children, className }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={c("ui win", className)} style={{ fontFamily: UI_FONT }}>
      <div className={s.chrome}>
        <i />
        <i />
        <i />
        <span className={s.url}>{url}</span>
      </div>
      {children}
    </div>
  )
}

type Nav = "home" | "projects" | "proposals" | "team"
function Shell({ on, crumbs, head, children, url }: { on: Nav; crumbs?: string[]; head: ReactNode; children?: ReactNode; url: string }) {
  const links: [Nav, string][] = [
    ["home", "Home"],
    ["projects", "Projects"],
    ["proposals", "Proposals"],
    ["team", "Team"],
  ]
  return (
    <Window url={url}>
      <div className={s.app}>
        <header className={s.header}>
          <span className={s.wordmark}>TaskMaster</span>
          <div className={s.links}>
            {links.map(([k, label]) => (
              <span key={k} className={on === k ? s.on : undefined}>
                {label}
              </span>
            ))}
            <span>Settings</span>
          </div>
          <span className={s.hright}>
            <Search />
            <Bell />
            <span className={s.row}>
              <Av name="Violet Hyun" /> Violet Hyun <ChevronDown style={{ width: 14, height: 14 }} />
            </span>
          </span>
        </header>
        <div className={s.main}>
          <div className={s.band}>
            {crumbs && crumbs.length > 1 ? (
              <div className={s.crumbs}>
                {crumbs.map((cr, i) => (
                  <span key={cr}>
                    {i === crumbs.length - 1 ? <b>{cr}</b> : cr}
                    {i < crumbs.length - 1 ? <span style={{ margin: "0 7px" }}>/</span> : null}
                  </span>
                ))}
              </div>
            ) : null}
            {head}
          </div>
          {children ? <div className={s.body}>{children}</div> : null}
        </div>
      </div>
    </Window>
  )
}

/* ---------------- Home ---------------- */
export function HomeScreen() {
  return (
    <Shell
      on="home"
      url="taskmaster.app/home"
      head={
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 24, alignItems: "end" }}>
          <div>
            <div className={s.eyebrow}>Monday, Dec 14</div>
            <div className={s.h1}>
              <span data-pin="1" data-pin-at="r">My workspace</span>
            </div>
            <div className={s.row} style={{ alignItems: "flex-end", gap: 14, marginTop: 18 }}>
              <span className={s.big}>3</span>
              <span style={{ fontSize: 13, color: "var(--t2)", paddingBottom: 6, lineHeight: 1.35 }}>
                decisions and actions
                <br />
                need you today
              </span>
            </div>
            <div className={s.strip} style={{ marginTop: 14 }}>
              <span className={c("chip c-red")}>
                <Bell /> Respond to Sam&apos;s concern
              </span>
              <span className={c("chip c-yellow")}>
                <Clock /> Required review due tomorrow
              </span>
              <span className={c("chip c-red")}>
                <Bell /> 1 task overdue
              </span>
            </div>
          </div>
          <div style={{ display: "grid", justifyItems: "end", gap: 10 }}>
            <div className={s.row}>
              <span className={s.btn}>
                <Briefcase /> All projects
              </span>
              <span className={c("btn dark")}>
                <Plus /> New work item
              </span>
            </div>
            <span style={{ fontSize: 11, color: "var(--t3)" }}>Latest update: 4 since yesterday</span>
          </div>
        </div>
      }
    >
      <div className={s.cols}>
        <div className={s.lane} data-pin="2" data-pin-at="tr">
          <div className={s.laneh}>
            <b>Needs you</b>
            <span>3</span>
            <p>Decisions you own and input others are waiting on</p>
          </div>
          <div className={c("card item sel")}>
            <div className={s.meta}>
              <GitPullRequestArrow /> Your proposal · Subscription Management
            </div>
            <div className={s.ti}>Upcoming subscription reminders</div>
            <span className={c("chip c-red")}>
              <Bell /> 1 concern
            </span>
            <div className={s.ft}>Payment date accuracy · Sam owns the resolution</div>
          </div>
          <div className={c("card item")}>
            <div className={s.meta}>
              <MessageSquare /> Review · Required · International Transfers
            </div>
            <div className={s.ti}>Retry failed transfers automatically</div>
            <span className={c("chip c-yellow")}>
              <Clock /> Due tomorrow
            </span>
            <div className={s.ft}>From Priya Raman</div>
          </div>
          <div className={c("card item")}>
            <div className={s.meta}>
              <FileText /> Asked of you · Subscription Management
            </div>
            <div className={s.ti}>Reminder copy for the help centre</div>
            <span className={c("chip c-gray")}>Due Dec 16</span>
            <div className={s.ft}>From Dana Kim</div>
          </div>
        </div>
        <div className={s.lane}>
          <div className={s.laneh}>
            <b>To execute</b>
            <span>3</span>
            <p>Committed tasks assigned to you</p>
          </div>
          {[
            ["TM-142 · Subscription Management", "Build subscription overview", <span key="a" className={c("chip c-violet")}><CircleDot /> In progress</span>, "Due Dec 18 · 2d"],
            ["TM-131 · Customer Onboarding", "Audit identity check screens", <span key="b" className={c("chip c-red")}><Bell /> Overdue</span>, "Was due Dec 12 · 1d"],
            ["TM-138 · Subscription Management", "Design reminder settings", <span key="c" className={c("chip c-gray")}><Circle /> To do</span>, "Due Dec 21 · 1d"],
          ].map(([m, t, chip, f]) => (
            <div key={t as string} className={c("card item")}>
              <div className={s.meta}>
                <Check /> Task · {m}
              </div>
              <div className={s.ti}>{t}</div>
              {chip}
              <div className={s.ft}>{f}</div>
            </div>
          ))}
        </div>
        <div className={s.lane} data-pin="3" data-pin-at="tr">
          <div className={s.laneh}>
            <b>Updates</b>
            <span>4</span>
            <p>Changes that affect your work</p>
          </div>
          <div className={s.card}>
            {[
              ["TM-143 moved from Dec 17 to Dec 19", "Your task TM-142 depends on it · Sam · 4h ago"],
              ["Violet moved the target release to Jan 29", "Subscription Management · was Jan 22 · Yesterday"],
              ["Leo completed Audit existing payment data", "Subscription Management · Yesterday"],
              ["Dana linked 4 new support tickets", "Upcoming subscription reminders · Dec 12"],
            ].map(([b, t]) => (
              <div key={b} className={s.upd}>
                <b>{b}</b>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  )
}

/* ---------------- Projects ---------------- */
export function ProjectsScreen() {
  const P: [string, string, string, string, number, number, string, string, string][] = [
    ["Subscription Management", "Help customers manage recurring expenses", "On track", "c-violet", 13, 29, "Due Jan 29 · 46 days", "2 open decisions · 1 concern", ""],
    ["International Transfers", "Fewer failed transfers abroad", "At risk", "c-red", 22, 27, "Due Jan 16 · 33 days", "1 decision due Dec 18", ""],
    ["Card Security", "Help customers spot card fraud sooner", "On track", "c-violet", 19, 28, "Due Feb 14 · 62 days", "No open decisions", ""],
    ["Savings Goals", "Help customers save toward a goal", "Planning", "c-gray", 0, 12, "Due Mar 3 · 79 days", "3 open decisions", ""],
    ["Customer Onboarding", "Get new customers to their first payment sooner", "On track", "c-violet", 8, 21, "Due Feb 26 · 74 days", "1 open decision", ""],
  ]
  return (
    <Shell
      on="projects" crumbs={["Projects"]} url="taskmaster.app/projects"
      head={
          <div className={s.between}>
            <div>
              <div className={s.eyebrow}>5 active · 1 completed</div>
              <div className={s.h1}>Projects</div>
            </div>
            <span className={c("btn dark")}>
              <Plus /> New project
            </span>
          </div>
      }
    >
      <div className={s.between} style={{ marginTop: 14 }}>
        <div className={s.tabs}>
          <span className={s.on}>Active · 5</span>
          <span>Completed · 1</span>
          <span>All · 6</span>
        </div>
        <div className={s.row}>
          <span className={c("input")} style={{ width: 180, color: "var(--t3)", fontSize: 12, padding: "6px 10px" }}>
            Search projects
          </span>
          <span className={s.btn} data-pin="2" data-pin-at="tr">Sort: Most urgent</span>
        </div>
      </div>
      <div className={s.pgrid}>
        {P.map(([t, d, st, tone, done, total, due, dec]) => (
          <div key={t} className={c("card proj", st === "At risk" && "inv")} {...(st === "At risk" ? { "data-pin": "1", "data-pin-at": "tr" } : {})}>
            <div className={s.between}>
              <span className={s.pt}>{t}</span>
              <span className={c("chip", tone)}>{st}</span>
            </div>
            <div className={s.pd}>{d}</div>
            <div className={s.between} style={{ gap: 10 }}>
              <div className={s.bar} style={{ flex: 1 }}>
                <i style={{ width: `${(done / total) * 100}%`, background: tone === "c-red" ? "#fff" : undefined }} />
              </div>
              <span style={{ fontSize: 10.5, color: "var(--t3)" }}>
                {done} of {total} tasks
              </span>
            </div>
            <div className={s.pf}>
              <span className={s.meta}>
                <Calendar /> {due}
              </span>
              <span className={s.meta} style={{ color: dec.startsWith("No") ? "var(--t3)" : "var(--t1)", fontWeight: dec.startsWith("No") ? 400 : 600 }}>
                <GitPullRequestArrow /> <span {...(dec.startsWith("3 open") ? { "data-pin": "3", "data-pin-at": "r" } : {})}>{dec}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  )
}

/* ---------------- Modals ---------------- */
function ModalStage({ url, children }: { url: string; children: ReactNode }) {
  return (
    <Window url={url}>
      <div className={s.overlay}>{children}</div>
    </Window>
  )
}

export function NewProjectScreen() {
  return (
    <ModalStage url="taskmaster.app/projects/new">
      <div className={s.modal}>
        <div className={c("mh between")} style={{ alignItems: "flex-start" }}>
          <div>
            <div className={s.h1} style={{ fontSize: 18 }}>
              New project
            </div>
            <div className={s.sub}>You add proposals and tasks after you create the project.</div>
          </div>
          <X size={16} color="#9a99a1" />
        </div>
        <div className={s.mb}>
          <div>
            <div className={s.label}>Project name</div>
            <div className={s.input}>Subscription Management</div>
          </div>
          <div>
            <div className={s.label}>Goal</div>
            <div className={c("input area")} data-pin="1" data-pin-at="l">Help customers understand and manage their recurring expenses.</div>
            <div className={s.hint}>Describe the outcome, not the solution. Proposals compare solutions later.</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <div className={s.label}>Owner</div>
              <div className={c("input row")} data-pin="2" data-pin-at="l">
                <Av name="Violet Hyun" sm /> Violet Hyun
              </div>
            </div>
            <div>
              <div className={s.label}>Deadline</div>
              <div className={c("input between")}>
                Jan 29, 2027 <Calendar size={13} color="#9a99a1" />
              </div>
            </div>
          </div>
          <div>
            <div className={s.label}>Team</div>
            <div className={c("input row")} style={{ gap: 6 }} data-pin="3" data-pin-at="r">
              {["Jordan Lee", "Sam Okafor", "Priya Raman"].map((n) => (
                <span key={n} className={s.tag}>
                  <Av name={n} sm /> <b>{n}</b> <X size={10} />
                </span>
              ))}
              <span style={{ color: "var(--t3)", fontSize: 11.5 }}>+ Add</span>
            </div>
            <div className={s.hint}>Teammates see this project on their Home once they have an assignment.</div>
          </div>
          <div className={s.check} data-pin="4" data-pin-at="r">
            <span className={s.box}>
              <Check strokeWidth={3} />
            </span>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Require an engineering review before scope is committed</div>
              <div className={s.hint} style={{ marginTop: 2 }}>
                Proposals in this project stay proposals until an engineer assesses effort.
              </div>
            </div>
          </div>
        </div>
        <div className={s.mf}>
          <span className={s.btn}>Cancel</span>
          <span className={c("btn dark")}>Create project</span>
        </div>
      </div>
    </ModalStage>
  )
}

export function CreateItemScreen() {
  return (
    <ModalStage url="taskmaster.app/new">
      <div className={s.modal}>
        <div className={c("mh between")} style={{ alignItems: "flex-start" }}>
          <div>
            <div className={s.h1} style={{ fontSize: 18 }}>
              Create work item
            </div>
            <div className={s.sub}>Pick Proposal when the scope needs input before anyone builds.</div>
          </div>
          <X size={16} color="#9a99a1" />
        </div>
        <div className={s.mb}>
          <div className={s.seg} data-pin="1" data-pin-at="r">
            <span>Task</span>
            <span className={s.on}>Proposal</span>
          </div>
          <div>
            <div className={s.label}>Title</div>
            <div className={s.input}>Introduce subscription payment reminders</div>
          </div>
          <div>
            <div className={s.label}>Project</div>
            <div className={s.input}>Subscription Management</div>
          </div>
          <dl className={s.kv} style={{ margin: 0 }}>
            <dt>Proposal owner</dt>
            <dd>Jordan Lee</dd>
          </dl>
          <div className={s.note} style={{ padding: "12px 12px" }}>
            <dl className={s.kv} style={{ margin: 0 }}>
              <dt>Decision owner</dt>
              <dd>Violet Hyun</dd>
              <dt>Input required from</dt>
              <dd><span data-pin="2" data-pin-at="r">Sam Okafor, Dana Kim</span></dd>
              <dt>Decision deadline</dt>
              <dd>Dec 18</dd>
              <dt>Keep informed</dt>
              <dd><span data-pin="3" data-pin-at="r">Leo Martins, Priya Raman</span></dd>
            </dl>
          </div>
          <div className={s.hint} style={{ marginTop: -4 }}>
            These fields only appear for proposals. A task needs an assignee and a due date.
          </div>
        </div>
        <div className={s.mf}>
          <span className={s.btn}>Cancel</span>
          <span className={c("btn dark")}>Create proposal</span>
        </div>
      </div>
    </ModalStage>
  )
}

/* ---------------- Project detail ---------------- */
export function ProjectDetailScreen() {
  const rows: [string, string, string, string, string][] = [
    ["TM-143", "Investigate recurring payment patterns", "Sam Okafor", "progress", "Dec 19"],
    ["TM-142", "Build subscription overview", "Jordan Lee", "progress", "Dec 18"],
    ["TM-138", "Design reminder settings", "Jordan Lee", "todo", "Dec 21"],
    ["TM-149", "Define notification preferences", "Violet Hyun", "todo", "Jan 6"],
    ["TM-126", "Audit existing payment data", "Leo Martins", "done", "Dec 10"],
    ["TM-127", "Map subscription management journey", "Jordan Lee", "done", "Dec 11"],
  ]
  const st = {
    progress: <span className={c("chip c-violet")}><CircleDot /> In progress</span>,
    todo: <span className={c("chip c-gray")}><Circle /> To do</span>,
    done: <span className={c("chip c-green")}><Check /> Completed</span>,
  } as const
  const cols = { gridTemplateColumns: "64px minmax(0,1fr) 150px 120px 60px" }
  return (
    <Shell
      on="projects" crumbs={["Projects", "Subscription Management"]} url="taskmaster.app/projects/subscriptions"
      head={
          <div className={s.between} style={{ alignItems: "flex-start" }}>
            <div>
              <div className={s.h1}>Subscription Management</div>
              <div className={s.row} style={{ marginTop: 6, fontSize: 11.5, color: "var(--t2)", gap: 12 }}>
                <span className={s.row} style={{ gap: 5 }}>
                  <Av name="Violet Hyun" sm /> Project lead Violet Hyun
                </span>
                <span className={s.meta} style={{ fontSize: 11.5 }}>
                  <Calendar /> Target release Jan 29
                </span>
                <span className={s.meta} style={{ fontSize: 11.5 }}>
                  <CheckCircle2 /> <span data-pin="1" data-pin-at="r">Help customers understand and manage their recurring expenses</span>
                </span>
              </div>
            </div>
            <span className={c("btn dark")}>
              <Plus /> New work item
            </span>
          </div>
      }
    >
      <div className={s.tabs} style={{ marginTop: 14 }} data-pin="3" data-pin-at="r">
        <span>Overview</span>
        <span className={s.on}>Tasks · 29</span>
        <span>Proposals · 4</span>
      </div>
      <div className={c("card between")} style={{ marginTop: 12, padding: "12px 14px", alignItems: "flex-start" }}>
        <div>
          <div className={s.eyebrow}>Outline</div>
          <div style={{ fontSize: 12.5, fontWeight: 500, marginTop: 3, maxWidth: 520 }}>
            Ship recurring payment detection by Jan 8, then agree how reminders should work before the Jan 29 release.
          </div>
        </div>
        <div style={{ width: 170 }} data-pin="2" data-pin-at="l">
          <div className={s.between}>
            <span className={s.eyebrow}>Progress</span>
            <span style={{ fontSize: 12, fontWeight: 700 }}>13 of 29</span>
          </div>
          <div className={s.bar} style={{ marginTop: 7 }}>
            <i style={{ width: "45%" }} />
          </div>
        </div>
      </div>
      <div className={s.between} style={{ margin: "16px 0 8px" }}>
        <span>
          <b style={{ fontSize: 13 }}>Tasks</b> <span className={s.sub}>6 this sprint</span>
        </span>
        <div className={s.row}>
          <span className={c("btn ghost")}>Assignee</span>
          <span className={c("btn ghost")}>Status</span>
          <div className={s.tabs}>
            <span className={s.on}>List</span>
            <span>Board</span>
          </div>
        </div>
      </div>
      <div className={s.table}>
        <div className={c("tr th")} style={cols}>
          <span>ID</span>
          <span>Task</span>
          <span>Assignee</span>
          <span>Status</span>
          <span style={{ textAlign: "right" }}>Due</span>
        </div>
        {rows.map(([id, t, who, k, due]) => (
          <div key={id} className={s.tr} style={cols}>
            <span className={s.id}>{id}</span>
            <span style={{ fontWeight: 500 }}>{t}</span>
            <span className={s.row} style={{ gap: 6 }}>
              <Av name={who} sm /> {who}
            </span>
            <span>{st[k as keyof typeof st]}</span>
            <span style={{ textAlign: "right", color: "var(--t2)" }}>{due}</span>
          </div>
        ))}
      </div>
    </Shell>
  )
}

/* ---------------- Task detail (side sheet) ---------------- */
export function TaskDetailScreen() {
  return (
    <Window url="taskmaster.app/tasks/TM-142">
      <div className={s.overlay} style={{ padding: "26px 0" }}>
        <div className={s.modal} style={{ width: 560 }}>
          <div className={c("between")} style={{ padding: "12px 18px", borderBottom: "1px solid var(--line)", fontSize: 11.5, color: "var(--t3)" }}>
            <span>
              TM-142 <span style={{ margin: "0 6px" }}>/</span> Subscription Management
            </span>
            <span className={s.row} style={{ gap: 12 }}>
              <Link2 size={14} /> <MoreHorizontal size={14} /> <X size={14} />
            </span>
          </div>
          <div style={{ padding: "16px 18px 18px", display: "grid", gap: 14 }}>
            <div className={s.h1} style={{ fontSize: 18, marginTop: 0 }}>
              Build subscription overview
            </div>
            <div className={s.tabs}>
              <span>To do</span>
              <span className={s.on}>In progress</span>
              <span>Completed</span>
            </div>
            <div className={s.concern} data-pin="1" data-pin-at="tr">
              <div style={{ fontSize: 12 }}>Sam raised a concern: this overview reuses the shared transaction list, which other products depend on.</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 8 }}>Needs further alignment?</div>
              <div className={s.between} style={{ marginTop: 6 }}>
                <span className={s.hint} style={{ marginTop: 0 }}>
                  Convert this task into a proposal. Its context and activity history come with it.
                </span>
                <span className={s.row}>
                  <span className={c("btn ghost")}>Keep as task</span>
                  <span className={c("btn dark")}>Convert to proposal</span>
                </span>
              </div>
            </div>
            <dl className={s.kv} style={{ gridTemplateColumns: "110px 1fr", margin: 0 }}>
              {[
                ["Assignee", "Jordan Lee"],
                ["Keep informed", "Violet Hyun, Sam Okafor"],
                ["Due", "Dec 18 · in 4 days"],
                ["Effort", "2d · estimated by Sam"],
                ["Depends on", "TM-143 Investigate recurring payment patterns · moved to Dec 19"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}>
                  <dt>{k === "Keep informed" ? <span data-pin="2" data-pin-at="l">{k}</span> : k}</dt>
                  <dd style={{ textAlign: "left" }}>{v}</dd>
                </div>
              ))}
            </dl>
            <div className={s.note} data-pin="3" data-pin-at="l">
              <div className={s.between}>
                <span className={s.eyebrow}>Why this task exists</span>
                <span className={c("chip c-green")}>
                  <Lock /> Committed Dec 11
                </span>
              </div>
              <div className={s.row} style={{ marginTop: 6, fontWeight: 700, fontSize: 12.5 }}>
                <GitPullRequestArrow size={13} /> Automatic recurring payment detection
              </div>
              <div style={{ fontSize: 11.5, color: "var(--t2)", marginTop: 4 }}>
                Merchant pattern matching was chosen. Manual tagging waits until we know how accurate detection is.
              </div>
              <div className={s.hint}>Decided by Violet Hyun · Sam and Dana reviewed</div>
            </div>
            <div>
              <div className={s.ptitle}>Activity</div>
              <div className={s.timeline}>
                <div>
                  <b>Jordan Lee moved this to In progress</b>
                  <div className={s.hint} style={{ marginTop: 1 }}>
                    Dec 14, 9:12 · Violet and Sam notified
                  </div>
                </div>
                <div>
                  <b>Violet Hyun created this task from the committed scope</b>
                  <div className={s.hint} style={{ marginTop: 1 }}>
                    Dec 11
                  </div>
                </div>
              </div>
              <div className={s.input} style={{ marginTop: 10, color: "var(--t3)" }}>
                Share a progress update or blocker
              </div>
            </div>
          </div>
        </div>
      </div>
    </Window>
  )
}

/* ---------------- Proposal detail ---------------- */
export function ProposalDetailScreen() {
  return (
    <Shell
      on="proposals" crumbs={["Projects", "Subscription Management", "Upcoming subscription reminders"]} url="taskmaster.app/proposals/42"
      head={
          <div className={s.between} style={{ alignItems: "flex-start" }}>
            <div>
                            <div className={s.h1}>Upcoming subscription reminders</div>
              <div className={s.row} style={{ marginTop: 6, fontSize: 11.5, color: "var(--t2)" }}>
                <span className={c("chip c-violet")}>In review</span> Decision owner: Violet Hyun · Proposal owner: Jordan Lee
              </div>
            </div>
            <div className={s.row}>
              <span className={s.btn}>Copy link</span>
              <span className={s.btn}>Request input</span>
            </div>
          </div>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 260px", gap: 12, marginTop: 14 }}>
        <div style={{ display: "grid", gap: 12 }}>
          <div className={c("card panel")} data-pin="1" data-pin-at="tr">
            <div className={s.ptitle}>User problem</div>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>Customers are surprised by recurring subscription payments.</div>
            <div style={{ fontSize: 11.5, color: "var(--t2)", marginTop: 5 }}>
              Support wants a reminder before every payment. Engineering is unsure payment dates are predictable, and design wants to avoid flooding customers
              with notifications.
            </div>
            <div className={s.chips} style={{ marginTop: 9 }}>
              <span className={s.tag}>
                <MessageSquare size={11} /> 12 support tickets
              </span>
              <span className={s.tag}>
                <FileText size={11} /> Call notes · Nov 28
              </span>
              <span className={s.tag}>
                <Link2 size={11} /> #subs-feedback thread
              </span>
            </div>
          </div>
          <div className={c("card panel")}>
            <div className={s.ptitle}>Proposed solution</div>
            <div className={s.note}>
              <div style={{ fontWeight: 700 }}>Weekly payments digest</div>
              <div style={{ fontSize: 11.5, color: "var(--t2)", marginTop: 3 }}>Notify customers of upcoming payments through a weekly summary.</div>
              <div className={s.hint}>View prototype · Estimated effort: 2 days</div>
            </div>
          </div>
          <div className={c("card panel")}>
            <div className={s.between} style={{ marginBottom: 8 }}>
              <span className={s.ptitle} style={{ margin: 0 }}>
                Outstanding concerns
              </span>
              <span className={c("chip c-red")}>1 unresolved</span>
            </div>
            <div className={s.concern} data-pin="3" data-pin-at="l">
              <div style={{ fontWeight: 700, fontSize: 12.5 }}>Payment date accuracy</div>
              <div style={{ fontSize: 11.5, color: "var(--t2)", marginTop: 3 }}>Confirm whether upcoming payment dates are predictable.</div>
              <div className={s.between} style={{ marginTop: 8, fontSize: 11 }}>
                <span className={s.row} style={{ gap: 5 }}>
                  <Av name="Sam Okafor" sm /> Owner: Sam Okafor
                </span>
                <span style={{ color: "var(--t3)" }}>Due Dec 18</span>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div className={c("card panel")} data-pin="2" data-pin-at="tr">
            <div className={s.ptitle}>Stakeholder involvement</div>
            <div className={s.eyebrow} style={{ marginBottom: 6 }}>
              Input required
            </div>
            {[
              ["Sam Okafor", "Engineering", <span key="1" className={c("chip c-red")}>Concern</span>],
              ["Dana Kim", "Customer support", <span key="2" className={c("chip c-green")}>Approved</span>],
            ].map(([n, r, ch]) => (
              <div key={n as string} className={s.between} style={{ padding: "5px 0" }}>
                <span className={s.row}>
                  <Av name={n as string} sm />
                  <span style={{ fontSize: 12 }}>
                    <b style={{ fontWeight: 600 }}>{n}</b>
                    <span style={{ display: "block", fontSize: 10.5, color: "var(--t3)" }}>{r}</span>
                  </span>
                </span>
                {ch}
              </div>
            ))}
            <div className={s.eyebrow} style={{ margin: "10px 0 6px" }}>
              Keep informed
            </div>
            {[
              ["Leo Martins", "Engineering"],
              ["Priya Raman", "Engineering"],
            ].map(([n, r]) => (
              <div key={n} className={s.row} style={{ padding: "5px 0" }}>
                <Av name={n} sm />
                <span style={{ fontSize: 12 }}>
                  <b style={{ fontWeight: 600 }}>{n}</b>
                  <span style={{ display: "block", fontSize: 10.5, color: "var(--t3)" }}>{r}</span>
                </span>
              </div>
            ))}
          </div>
          <div className={c("card panel")} data-pin="4" data-pin-at="tr">
            <div className={s.ptitle}>Awaiting resolution</div>
            <div style={{ fontSize: 11.5, color: "var(--t2)" }}>Sam needs to resolve the payment date concern before this is committed.</div>
            <span className={c("btn off")} style={{ width: "100%", justifyContent: "center", marginTop: 10 }}>
              Commit to execution
            </span>
          </div>
        </div>
      </div>
    </Shell>
  )
}

/* ---------------- Team workload ---------------- */
export function TeamScreen() {
  const T: [string, string, string[], number, number, string, string][] = [
    ["Sam Okafor", "Engineering", ["TM-143 Payment patterns 3d", "TM-151 Transfer retries 3d", "TM-160 Card freeze 2d", "Concern Payment dates 1d", "Review Reminders 1d"], 10, 8, "Over by 2d", "c-red"],
    ["Leo Martins", "Engineering", ["TM-152 FX rate cache 4d", "TM-155 Transfer logs 3d", "Review Card alerts 1d"], 8, 8, "At capacity", "c-yellow"],
    ["Priya Raman", "Engineering", ["TM-144 Overview filters 1d", "TM-146 Category icons 1d", "TM-153 Retry rules 4d"], 6, 8, "2d free", "c-green"],
    ["Jordan Lee", "Product design", ["TM-142 Subscription overview 2d", "TM-138 Reminder UI 1d", "TM-131 ID screens 1d", "Proposal Cancel in-app 1d"], 5, 8, "3d free", "c-green"],
    ["Violet Hyun", "Product", ["TM-149 Notification prefs 0.5d", "Decision Reminders 1d", "Proposal Savings rules 2.5d"], 4, 6, "2d free", "c-green"],
    ["Dana Kim", "Customer support", ["TM-147 Support macros 2d", "TM-139 Reminder FAQ 0.5d"], 0, 0, "Not set", "c-gray"],
  ]
  const cols = { gridTemplateColumns: "150px minmax(0,1fr) 170px" }
  return (
    <Shell
      on="team" crumbs={["Team"]} url="taskmaster.app/team"
      head={
          <div className={s.between}>
            <div>
              <div className={s.eyebrow}>Personal Finance · 6 people · 33 of 38d planned · 5d on reviews and concerns</div>
              <div className={s.h1}>Team</div>
            </div>
            <div className={s.row}>
              <span className={s.btn}>
                <Calendar /> Sprint 23 · Dec 14 to 24
              </span>
              <span className={s.btn}>
                <Briefcase /> All projects
              </span>
            </div>
          </div>
      }
    >
      <div className={s.table} style={{ marginTop: 14 }}>
        <div className={c("tr th")} style={cols}>
          <span>Member</span>
          <span><span data-pin="1" data-pin-at="r">Active assignments</span></span>
          <span>Planned / available</span>
        </div>
        {T.map(([n, r, items, used, avail, label, tone]) => {
          const pct = avail ? Math.min(100, (used / avail) * 100) : 0
          const fill = tone === "c-green" ? "#8e8c83" : "var(--dk)"
          return (
            <div key={n} className={s.tr} style={{ ...cols, alignItems: "start", padding: "11px 14px" }}>
              <span className={s.row}>
                <Av name={n} sm />
                <span style={{ fontSize: 12 }}>
                  <b style={{ fontWeight: 600 }}>{n}</b>
                  <span style={{ display: "block", fontSize: 10.5, color: "var(--t3)" }}>{r}</span>
                </span>
              </span>
              <span className={s.chips}>
                {items.map((it) => {
                  const [head, ...rest] = it.split(" ")
                  const kind = /^(Concern|Review|Proposal|Decision)$/.test(head)
                  return (
                    <span key={it} className={s.tag} style={kind ? { background: "var(--greige)", borderColor: "var(--greige)" } : undefined} {...(it === "Review Reminders 1d" ? { "data-pin": "3", "data-pin-at": "r" } : {})}>
                      <b>{head}</b> {rest.join(" ")}
                    </span>
                  )
                })}
              </span>
              <span style={{ display: "grid", gap: 6 }}>
                <span className={s.between} style={{ gap: 8 }}>
                  <span className={s.cap} style={{ flex: 1, ...(avail ? {} : { backgroundImage: "repeating-linear-gradient(90deg,#e4e4e8 0 3px,transparent 3px 6px)" }) }}>
                    <i style={{ width: `${pct}%`, background: fill }} />
                  </span>
                  <span style={{ fontSize: 10.5, color: "var(--t3)", width: 34, textAlign: "right" }}>{avail ? `${used} / ${avail}d` : "- / -"}</span>
                </span>
                <span className={s.between}>
                  <span className={c("chip", tone)} {...(tone === "c-red" ? { "data-pin": "2", "data-pin-at": "r" } : {})}>{label}</span>
                  {tone === "c-red" ? <span className={s.btn} style={{ padding: "3px 8px", fontSize: 10.5 }}>Rebalance</span> : null}
                  {tone === "c-gray" ? <span className={s.btn} style={{ padding: "3px 8px", fontSize: 10.5 }}>Ask Dana</span> : null}
                </span>
              </span>
            </div>
          )
        })}
      </div>
    </Shell>
  )
}
