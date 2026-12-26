import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Github, Globe, Lightbulb, MessageCirclePlus, Rocket } from "lucide-react"
import WardrobeComposition from "@/components/infographics/wardrobe-composition"
import DiscardReasons from "@/components/infographics/discard-reasons"
import DisposalBehavior from "@/components/infographics/disposal-behavior"
import BuyingMotivations from "@/components/infographics/buying-motivations"
import StoriesAndMemories from "@/components/infographics/stories-and-memories"
import CircularPricingModel from "@/components/infographics/circular-pricing-model"
import ClothingLifecycle from "@/components/infographics/clothing-lifecycle"
import PassitOnLivePrototypeSection from "@/components/passiton/live-prototype-nfc-section"
import ProblemDownstreamImpact from "@/components/passiton/problem-downstream-impact"
import PassitOnDecisions from "@/components/passiton/decisions"
import PassitOnEvolution from "@/components/passiton/evolution"
import PassitOnDesignSystem from "@/components/passiton/design-system"
import PassitOnAnnotatedScreens from "@/components/passiton/annotated-screens"
import { CaseHero } from "@/components/case-hero"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"


export default function Page() {
  return (
      <>
      <Navigation />
      <main className="case-type pt-32 pb-24">
        <div className="site-col  space-y-24">

          {/* Back Button */}
          <Link 
            href="/#work" 
            className="!mb-14 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Link>

          {/* Hero Section */}
          <header id="overview" className="space-y-12 scroll-mt-32">
            <CaseHero
              nested
              slug="passiton"
              title="PASSIT ON"
              roles={["Research", "UX/UI Design", "Prototyping"]}
              tagline="An NFC-tagged fashion reuse app that keeps a garment's story with it, owner to owner."
              when="January – April 2026"
              forWhom={
                <>
                  Columbia Prototyping in Urban Tech. Capstone advised by Michael Krisch, featured on the{" "}
                  <a href="https://gsapp-cdp.github.io/archive/projects/2026/pass-it-on/" target="_blank" rel="noreferrer" className="underline decoration-foreground/20 underline-offset-4">
                    GSAPP thesis archive
                  </a>
                </>
              }
              summary="I led research and end-to-end design of a blockchain-enabled reuse app that extends a garment's life by making its history traceable."
              scope="NFC garment identity, an app to read and update custody history, listing flows for condition, materials and price, and incentives that keep pieces out of landfill."
              useCase="Someone passing on a tagged item shows what it's made of, how worn it is, its fair next price and who owned it before, so the next person can decide with confidence."
              links={[
                { label: "Live app", href: "https://passit-on-lac.vercel.app" },
                { label: "GitHub", href: "https://github.com/sh4771/PassitOn" },
              ]}
            />
{/* The Problem Statement */}
            <div className="border border-border/50 rounded-2xl p-6 md:p-8 space-y-6">
              <ProblemDownstreamImpact />

              {/* Animated Lifecycle Cycle */}
              <ClothingLifecycle />
            </div>

            {/* Approach */}
            <div className="space-y-4 max-w-3xl">
              <p className="cs-eyebrow">Approach</p>
              <h2 className="cs-h2">
                How I approached the problem
              </h2>
              <p className="text-sm text-foreground/60 text-pretty leading-relaxed">
                I ran research with 50 Gen Z users (ages 19–26) to understand how and why they
                let clothes go, especially when the item was still wearable.
              </p>
              <p className="text-sm text-foreground/60 text-pretty leading-relaxed">
                Most people were replacing pieces to keep up with trends, not because the clothing
                had failed physically. That suggested the friction wasn&apos;t mainly wear and
                tear; it was weak emotional attachment and little perceived long-term value.
              </p>
            </div>

          {/* Survey Introduction */}
          <div className="grid md:grid-cols-2 gap-10 md:gap-12 items-center">
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl md:text-4xl font-normal">50</span>
                <div>
                  <p className="text-base font-medium">respondents surveyed</p>
                  <p className="text-xs text-foreground/50">ages 19–26 (Gen Z)</p>
                </div>
              </div>
              
              <p className="text-sm text-foreground/60 text-pretty leading-relaxed">
                The setup, raw responses, and charts from that survey are below.
              </p>

              <p className="text-xs text-foreground/40 pt-3 border-t border-border/50">
                Understanding Behavior Survey
              </p>
            </div>

            <div className="bg-muted/40 rounded-3xl p-5 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-4 md:gap-5">
                <div className="md:row-span-2">
                  <Image
                    src="/images/survey-form.png"
                    alt="Google Forms survey interface"
                    width={400}
                    height={500}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
                <div>
                  <Image
                    src="/images/survey-responses.png"
                    alt="Survey response spreadsheet"
                    width={300}
                    height={200}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
                <div>
                  <Image
                    src="/images/survey-charts.png"
                    alt="Survey data visualization charts"
                    width={300}
                    height={200}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
              </div>
              <p className="text-xs text-foreground/40 text-center mt-3">
                Survey responses from 50 Gen Z participants on clothing consumption and disposal habits
              </p>
            </div>
          </div>
        </header>

        <div id="research" className="scroll-mt-32 space-y-24">
        <section>
          <WardrobeComposition />
        </section>

        <section>
          <DiscardReasons />
        </section>

        <section>
          <DisposalBehavior />
        </section>

        <section>
          <BuyingMotivations />
        </section>

        <section>
          <StoriesAndMemories />
        </section>
        </div>

        {/* Design intent */}
        <section id="design-intent" className="max-w-3xl space-y-4 scroll-mt-32">
          <p className="cs-eyebrow">Design intent</p>
          <h2 className="cs-h2">What I set out to build</h2>
          <p className="text-sm text-foreground/60 text-pretty leading-relaxed">
            From there, I focused on a system that could raise the perceived value of garments
            over time by making their history visible and shareable, so keeping or passing an
            item on could compete more fairly with buying new.
          </p>
        </section>

        <div id="decisions" className="scroll-mt-32">
          <PassitOnDecisions />
        </div>

        <div id="process" className="scroll-mt-32">
          <PassitOnEvolution />
        </div>

        <div id="design-system" className="scroll-mt-32">
          <PassitOnDesignSystem />
        </div>

        <div id="key-screens" className="scroll-mt-32">
          <PassitOnAnnotatedScreens />
        </div>

        <div id="prototype" className="scroll-mt-32">
          <PassitOnLivePrototypeSection />
        </div>

        <section id="solutions" className="scroll-mt-32">
          <CircularPricingModel />
        </section>

        {/* Reflection: learnings, time, next step */}
        <section id="reflection" className="relative scroll-mt-32">
          <div
            className="pointer-events-none absolute inset-x-0 -top-10 sm:-inset-x-8 bottom-0 -z-10 rounded-[40px] opacity-90 blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(34, 197, 94, 0.12), transparent 50%), radial-gradient(ellipse 70% 50% at 85% 70%, rgba(59, 130, 246, 0.08), transparent 45%)",
            }}
          />
          <div className="relative space-y-6 md:space-y-8">
            <article className="group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.18)] md:p-8">
              <span
                className="pointer-events-none absolute -right-2 -top-4 select-none text-[5rem] font-light leading-none text-foreground/[0.07] transition-opacity group-hover:text-foreground/[0.09] md:text-[6.5rem]"
                aria-hidden
              >
                01
              </span>
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-foreground/12 to-foreground/5 ring-2 ring-foreground/10 ring-offset-2 ring-offset-background">
                  <Lightbulb className="h-6 w-6 text-foreground/80" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 space-y-3">
                  <h2 className="cs-h2">What I learned</h2>
                  <div className="space-y-3 text-sm leading-relaxed text-foreground/65">
                    <p>
                      I tested an early version of the flow and saw people lean in when a
                      garment&apos;s <strong className="text-foreground/90 font-medium">story surfaced</strong>. Small
                      details, like where it came from or who owned it before, started to{" "}
                      <strong className="text-foreground/90 font-medium">reframe the piece</strong>.
                    </p>
                    <p>
                      I also saw that <strong className="text-foreground/90 font-medium">information alone is not enough</strong>.
                      How that story is experienced over time matters just as much as what is on the screen in one moment.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.16)] md:ml-4 md:p-8 lg:ml-8">
              <span
                className="pointer-events-none absolute -right-2 -top-4 select-none text-[5rem] font-light leading-none text-foreground/[0.07] group-hover:text-foreground/[0.09] md:text-[6.5rem]"
                aria-hidden
              >
                02
              </span>
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-emerald-600/5 ring-2 ring-emerald-500/20 ring-offset-2 ring-offset-background">
                  <MessageCirclePlus className="h-6 w-6 text-emerald-800/80 dark:text-emerald-200/90" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 space-y-3">
                  <h2 className="cs-h2">If I had more time</h2>
                  <div className="space-y-3 text-sm leading-relaxed text-foreground/65">
                    <p>
                      I would push the{" "}
                      <strong className="text-foreground/90 font-medium">chain of custody</strong> to feel more
                      active and ongoing, and test prompts for people to{" "}
                      <strong className="text-foreground/90 font-medium">leave messages</strong> and keep the story moving.
                    </p>
                    <p>
                      I&apos;m curious how{" "}
                      <strong className="text-foreground/90 font-medium">small interactions</strong>, repeated over time,
                      could reinforce value beyond a single reveal.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:to-foreground/[0.09] md:mr-4 md:p-8 lg:mr-10">
              <span
                className="pointer-events-none absolute -right-2 -top-4 select-none text-[5rem] font-light leading-none text-foreground/[0.08] group-hover:text-foreground/[0.11] md:text-[6.5rem]"
                aria-hidden
              >
                03
              </span>
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-sky-600/5 ring-2 ring-sky-500/25 ring-offset-2 ring-offset-background">
                  <Rocket className="h-6 w-6 text-sky-800/85 dark:text-sky-200/90" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 space-y-3">
                  <h2 className="cs-h2">Next step</h2>
                  <div className="space-y-3 text-sm leading-relaxed text-foreground/65">
                    <p>
                      I want to move past the prototype and{" "}
                      <strong className="text-foreground/90 font-medium">try this in a real setting</strong>, where I can
                      watch how people live with garments over weeks, not minutes.
                    </p>
                    <p>
                      The open question for me is whether this system can{" "}
                      <strong className="text-foreground/90 font-medium">shift behavior</strong>, not only how the piece is
                      perceived in the lab.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>


        <ContinueLink />
        </div>
      </main>
      <Footer />
      </>
  )
}
