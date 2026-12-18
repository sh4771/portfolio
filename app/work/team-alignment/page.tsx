import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft } from "lucide-react"
import { CaseHero } from "@/components/case-hero"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"

export const metadata: Metadata = {
  title: "Designing for Alignment in Fast-Paced Product Teams · Violet Hyun",
  description:
    "TaskMaster, a change-aware project management concept that helps product teams understand the impact of a change and coordinate next steps before execution gets disrupted.",
}

const IMG = "/images/team-alignment"

function Figure({ src, alt, w, h, caption }: { src: string; alt: string; w: number; h: number; caption?: string }) {
  return (
    <figure className="space-y-3">
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-card">
        <Image src={`${IMG}/${src}`} alt={alt} width={w} height={h} className="h-auto w-full" sizes="(min-width: 1024px) 1000px, 100vw" />
      </div>
      {caption ? <figcaption className="text-center text-xs text-foreground/50">{caption}</figcaption> : null}
    </figure>
  )
}

function Section({ id, n, eyebrow, title, children }: { id: string; n: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="space-y-8 scroll-mt-32">
      <div className="max-w-3xl space-y-2">
        <p className="cs-eyebrow">
          {n} · {eyebrow}
        </p>
        <h2 className="cs-h2">{title}</h2>
      </div>
      {children}
    </section>
  )
}

const SCREENS = [
  { src: "home.webp", h: 1630, title: "Home", story: "Monday morning: Violet catches up and sees only the decisions that need her, the tasks she owns, and changes that affect her work." },
  { src: "projects.webp", title: "Projects", story: "Open decisions sit next to delivery progress, sorted by urgency, so blockers surface before they hit a deadline." },
  { src: "new-project.webp", title: "New project", story: "Goal first, then an owner, the team, and a review policy, so the team shares one objective before exploring solutions." },
  { src: "create-work-item.webp", title: "Task or proposal", story: "Updating a status tag is a task. Payment reminders need input, so they start as a proposal with a decision owner and a deadline." },
  { src: "project-detail.webp", h: 1630, title: "Project detail", story: "Committed tasks and open proposals live in the same project, with the shared objective and progress always in view." },
  { src: "task-detail.webp", title: "Task detail", story: "Routine work moves fast and keeps affected teammates informed. If complexity shows up, the task converts into a proposal with its history." },
  { src: "proposal-detail.webp", title: "Proposal detail", story: "Support wants reminders, engineering doubts date accuracy. Each concern gets an owner, and nothing commits until concerns are resolved." },
  { src: "team-workload.webp", title: "Team workload", story: "Reviews and concerns count as work. Before asking Sam to investigate, Violet sees he is already over capacity." },
]

export default function Page() {
  return (
    <>
      <Navigation />
      <main className="pt-32 pb-24">
        <div className="site-col space-y-24">
          <Link href="/#work" className="!mb-14 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>

          <CaseHero
            slug="team-alignment"
            title="Designing for Alignment in Fast-Paced Product Teams"
            roles={["Product design", "UX research"]}
            tagline="How might we help product teams stay aligned when plans change?"
            when="December 2026 · 5-day design sprint"
            forWhom="Revolut Graduate Programme 2027, product design home task"
            summary="TaskMaster, a change-aware project management platform that helps teams understand the impact of a change and coordinate the next steps before execution gets disrupted."
            note="Illustrative scenario. The team and the Subscription Management project are fictional and do not represent an actual Revolut initiative."
          />

          <Section id="problem" n="01" eyebrow="Problem" title="When requirements change, shared context breaks first">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
              <div className="space-y-4 text-[15px] leading-relaxed text-foreground/70">
                <p>
                  When product requirements evolve, cross-functional teams struggle to keep shared context and clear ownership. That creates delays
                  and coordination nobody needed.
                </p>
                <p>
                  I saw this firsthand as the product designer at Vendelux. Teammates on the same initiative understood it differently, and even after
                  product approval, an engineering constraint could reopen the discussion for hours.
                </p>
              </div>
              <Figure src="problem.webp" alt="Product owns priority, design owns experience, engineering owns feasibility. Who owns alignment? Unclear." w={1800} h={871} />
            </div>
            <Figure
              src="who-knows.webp"
              alt="A grid of four product changes showing which of PM, designer, engineer and user knew about each one"
              w={1800}
              h={720}
              caption="Who knows what? An illustrative reconstruction of my Vendelux experience."
            />
          </Section>

          <Section id="research" n="02" eyebrow="Research" title="How other teams handle it">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["monday.com's RACI model", "Explicit ownership and structured stakeholder involvement for significant decisions."],
                ["Amazon's Day 1 culture", "Scale the decision process to risk and reversibility."],
                ["Linear's updates and inbox", "Asynchronous awareness across projects without extra meetings."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-border/60 bg-card p-5">
                  <p className="text-sm font-semibold text-foreground">{t}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/65">{d}</p>
                </div>
              ))}
            </div>
            <p className="max-w-3xl text-[15px] leading-relaxed text-foreground/70">
              Slack fragments discussions. Jira supports planning and execution, but alignment still happens in separate conversations. The takeaway:
              different decisions need different levels of involvement. I wanted a workflow that keeps the team aligned{" "}
              <strong className="font-semibold text-foreground">without slowing down everyday work</strong>.
            </p>
          </Section>

          <Section id="iteration" n="03" eyebrow="Iteration" title="Not every change needs a discussion">
            <p className="max-w-3xl text-[15px] leading-relaxed text-foreground/70">
              My first idea gave every product change a shared space to discuss before execution. Thinking back to Vendelux, I realized that would
              stretch conversations and add the very coordination I wanted to cut. So I split the work in two.
            </p>
            <Figure src="iteration.webp" alt="Initial direction: product change, collaborative proposal, execution. Revised: product change splits into task or proposal, then execution." w={1800} h={400} />
            <div className="space-y-3">
              <h3 className="cs-h3">What if the level of collaboration adapted to the work itself?</h3>
              <Figure src="task-vs-proposal.webp" alt="Task: routine changes with an assignee and due date. Proposal: complex decisions with a decision owner, required input and a deadline." w={1800} h={548} />
            </div>
          </Section>

          <Section id="people" n="04" eyebrow="People" title="Who it's for">
            <div className="divide-y divide-border/60 rounded-2xl border border-border/60">
              {[
                ["Product manager", "Stay informed about decisions across projects without attending every discussion."],
                ["Product designer", "Keep stakeholders aligned on design changes without repeating the same context."],
                ["Engineer", "Understand the reasoning behind a change and raise technical constraints before building."],
                ["Customer success", "Bring customer requests in and stay informed about decisions that affect customers."],
              ].map(([who, need]) => (
                <div key={who} className="grid gap-1 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6">
                  <p className="text-sm font-semibold text-foreground">{who}</p>
                  <p className="text-sm leading-relaxed text-foreground/65">{need}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="designs" n="05" eyebrow="Final designs" title="One project, two workflows">
            <div className="space-y-16">
              {SCREENS.map((sc) => (
                <div key={sc.src} className="space-y-4">
                  <div className="max-w-2xl space-y-1">
                    <h3 className="cs-h3">{sc.title}</h3>
                    <p className="text-sm leading-relaxed text-foreground/65">{sc.story}</p>
                  </div>
                  <Figure src={sc.src} alt={`TaskMaster ${sc.title} screen with annotations`} w={1800} h={sc.h ?? 1397} />
                </div>
              ))}
            </div>
          </Section>

          <Section id="ai" n="06" eyebrow="Process" title="How I used AI">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Research", "Claude with Playwright MCP gathered public competitor references. I read them against my own experience to find the opportunity."],
                ["Concept", "AI challenged my assumptions and suggested alternative workflows. I chose the final direction from my research."],
                ["Product design", "I designed the screens by hand in Figma on a customized shadcn/ui and Untitled UI foundation. Claude with Figma MCP filled components with fictional data."],
                ["Storytelling", "ChatGPT helped tighten my writing. Claude with Figma MCP helped compose slides within my presentation system."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-border/60 bg-card p-5">
                  <p className="text-sm font-semibold text-foreground">{t}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/65">{d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="reflection" n="07" eyebrow="Reflection" title="What I learned">
            <div className="grid gap-8 md:grid-cols-2">
              <p className="text-[15px] leading-relaxed text-foreground/70">
                The brief asked me to be intentional about when to use AI. Brainstorming on my own first pushed me toward deeper questions about what
                users need. I now know better when AI adds value and when to trust my own judgment.
              </p>
              <div className="space-y-2">
                <h3 className="cs-h3">If I had more time</h3>
                <p className="text-[15px] leading-relaxed text-foreground/70">
                  I would test with people from different product teams, build a fully interactive prototype, and check how naturally people move
                  between tasks and proposals. Most of all, I would validate whether TaskMaster really reduces coordination without adding another
                  layer of work.
                </p>
              </div>
            </div>
          </Section>

          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  )
}
