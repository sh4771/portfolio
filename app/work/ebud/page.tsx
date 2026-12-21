import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"
import { EbudCaseStudy } from "@/components/ebud/case-study"

export const metadata = {
  title: "E-Bud · Violet Hyun",
  description: "E-Bud: an ear cuff with an inflatable mylar air pocket that protects hearing without blocking warnings on the street.",
}

export default function Page() {
  return (
    <>
      <Navigation />
      <main className="case-type pt-32 pb-24">
        <div className="site-col space-y-16">
          <Link href="/#work" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
          <EbudCaseStudy />
          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  )
}
