import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Plus_Jakarta_Sans } from "next/font/google"
import { CaseHero } from "@/components/case-hero"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"
import { Annotated, IterationFlow, OwnershipGap, TaskVsProposal, WhoKnows, type Note } from "@/components/team-alignment/visuals"
import {
  CreateItemScreen,
  HomeScreen,
  NewProjectScreen,
  ProjectDetailScreen,
  ProjectsScreen,
  ProposalDetailScreen,
  TaskDetailScreen,
  TeamScreen,
} from "@/components/team-alignment/screens"

export const metadata: Metadata = {
  title: "Designing for Alignment in Fast-Paced Product Teams · Violet Hyun",
  description:
    "TaskMaster, a change-aware project management concept that helps product teams understand the impact of a change and coordinate next steps before execution gets disrupted.",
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

const SCREENS: { title: string; story: string; width: number; screen: React.ReactNode; notes: Note[] }[] = [
  {
    title: "Home",
    story: "Monday morning: Violet catches up and sees only the decisions that need her, the tasks she owns, and changes that affect her work.",
    width: 1120,
    screen: <HomeScreen />,
    notes: [
      { title: "Personalized workspace", text: "Organized around my responsibilities rather than my job title." },
      { title: "Needs you", text: "Surface decisions that require my attention." },
      { title: "Updates", text: "Stay informed without attending every discussion." },
    ],
  },
  {
    title: "Projects",
    story: "Open decisions sit next to delivery progress, sorted by urgency, so blockers surface before they hit a deadline.",
    width: 1120,
    screen: <ProjectsScreen />,
    notes: [
      { title: "Early warning", text: "Identify potential blockers before they affect delivery." },
      { title: "Most urgent first", text: "Prioritize attention across multiple projects." },
      { title: "Open decisions", text: "See outstanding decisions alongside delivery progress." },
    ],
  },
  {
    title: "New project",
    story: "Goal first, then an owner, the team, and a review policy, so the team shares one objective before exploring solutions.",
    width: 780,
    screen: <NewProjectScreen />,
    notes: [
      { title: "Goal first", text: "Establish a shared objective before exploring solutions." },
      { title: "Owner", text: "Clarify ownership from the beginning." },
      { title: "Team", text: "Identify relevant teammates early." },
      { title: "Review policy", text: "Set expectations for stakeholder involvement." },
    ],
  },
  {
    title: "Task or proposal",
    story: "Updating a status tag is a task. Payment reminders need input, so they start as a proposal with a decision owner and a deadline.",
    width: 780,
    screen: <CreateItemScreen />,
    notes: [
      { title: "Task or proposal", text: "Tasks move straight into execution. Proposals gather input before anyone commits." },
      { title: "Input required", text: "Involve teammates whose expertise is necessary." },
      { title: "Keep informed", text: "Maintain awareness without requiring active participation." },
    ],
  },
  {
    title: "Project detail",
    story: "Committed tasks and open proposals live in the same project, with the shared objective and progress always in view.",
    width: 1120,
    screen: <ProjectDetailScreen />,
    notes: [
      { title: "Shared objective", text: "Keep the shared objective visible." },
      { title: "Outline and progress", text: "Make progress updates easy to communicate." },
      { title: "Tasks and proposals", text: "Separate committed work from ideas under consideration, in the same project." },
    ],
  },
  {
    title: "Task detail",
    story: "Routine work moves fast and keeps affected teammates informed. If complexity shows up, the task converts into a proposal with its history.",
    width: 780,
    screen: <TaskDetailScreen />,
    notes: [
      { title: "Convert to proposal", text: "When unexpected complexity shows up, the task becomes a proposal. Its context and activity come with it." },
      { title: "Keep informed", text: "Notify affected teammates without requiring approval." },
      { title: "Why this task exists", text: "Preserve the reasoning behind each task." },
    ],
  },
  {
    title: "Proposal detail",
    story: "Support wants reminders, engineering doubts date accuracy. Each concern gets an owner, and nothing commits until concerns are resolved.",
    width: 1120,
    screen: <ProposalDetailScreen />,
    notes: [
      { title: "User problem", text: "Ground discussions in the original customer need." },
      { title: "Input required", text: "Clarify whose input is necessary." },
      { title: "Concern owner", text: "Turn unresolved concerns into actionable responsibilities." },
      { title: "Awaiting resolution", text: "Commit only when relevant concerns are addressed." },
    ],
  },
  {
    title: "Team workload",
    story: "Reviews and concerns count as work. Before asking Sam to investigate, Violet sees he is already over capacity.",
    width: 1120,
    screen: <TeamScreen />,
    notes: [
      { title: "Across projects", text: "Surface responsibilities across multiple projects." },
      { title: "At capacity", text: "Identify bottlenecks before assigning more work." },
      { title: "Reviews count", text: "Recognize coordination as part of someone's workload." },
    ],
  },
]

const tmFont = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-tm" })

export default function Page() {
  return (
    <>
      <Navigation />
      <main className={`case-type pt-32 pb-24 ${tmFont.variable}`}>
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
              <OwnershipGap />
            </div>
            <WhoKnows />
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
            <IterationFlow />
            <div className="space-y-3">
              <h3 className="cs-h3">What if the level of collaboration adapted to the work itself?</h3>
              <TaskVsProposal />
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
                <div key={sc.title} className="space-y-5">
                  <div className="max-w-2xl space-y-1">
                    <h3 className="cs-h3">{sc.title}</h3>
                    <p className="text-sm leading-relaxed text-foreground/65">{sc.story}</p>
                  </div>
                  <Annotated width={sc.width} notes={sc.notes}>
                    {sc.screen}
                  </Annotated>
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
