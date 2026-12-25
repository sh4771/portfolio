import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { HolidayFooter } from "@/components/holiday/holiday-footer"

/** Mini Violet says the closing line; two ways to reach me underneath. */
export function Footer({ wide = false }: { wide?: boolean }) {
  const year = new Date().getFullYear()

  const regular = (
    <footer data-site-footer className="border-t border-border/60 bg-background text-foreground">
      <div className={wide ? "site-wide pt-16 pb-28" : "mx-auto w-full max-w-[1200px] px-6 pt-16 pb-28"}>
        <div className="grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10">
          <span className="block h-28 w-28 overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#f6efff,#e2d3f3_70%)] sm:h-32 sm:w-32">
            <Image src="/images/mini-violet/head.webp" alt="Mini Violet" width={128} height={128} className="h-full w-full object-cover" />
          </span>

          <div className="flex flex-col items-start gap-4">
            <p className="m-0 rounded-[22px] rounded-bl-md border border-border/60 bg-card px-5 py-4 text-[clamp(1.5rem,3.4vw,2.25rem)] leading-tight font-semibold tracking-tight text-balance">
              Bring me your messy ideas.
            </p>
            <p className="m-0 max-w-[40ch] text-lg text-foreground/60">I like making complicated things feel simple. Especially with good people <span aria-label="heart">💜</span></p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a href="mailto:violethyun@nyu.edu" className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-85">
                Say hi <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <a href="https://www.linkedin.com/in/violet-hyun/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-semibold transition-colors hover:border-foreground/40">
                LinkedIn <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
            <p className="m-0 pt-2 text-sm text-foreground/45">violethyun@nyu.edu · © Violet Hyun {year}</p>
          </div>
        </div>
      </div>
    </footer>
  )

  return <HolidayFooter fallback={regular} wrap={wide ? "site-wide" : "mx-auto w-full max-w-[1200px] px-6"} />
}
