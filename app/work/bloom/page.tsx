import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"
import { BloomCaseStudy } from "@/components/bloom/case-study"

export const metadata = {
  title: "Bloom · Violet Hyun",
  description: "Bloom: a 3D-printed phone case with a display on the back that grows a flower while you stay present.",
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
          <BloomCaseStudy />
          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  )
}
