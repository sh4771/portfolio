import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContinueLink } from "@/components/continue-link"
import { AlongXRStory } from "@/components/along-xr/story"

export const metadata = {
  title: "Along XR · Violet Hyun",
  description: "Along, beyond the screen: an independent AR eyewear exploration that continues the Along designathon project.",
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
          <AlongXRStory />
          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  )
}
