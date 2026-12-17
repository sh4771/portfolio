import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { SniffrDemo, SNIFFR_URL } from "@/components/fun/sniffr"

export const metadata: Metadata = {
  title: "Dating App for Dogs · Violet Hyun",
  description: "Sniffr, a swipe-to-match app for dogs. Owners browse nearby pups by breed, distance, and favorite activities, then match for park dates.",
}

export default function SniffrPage() {
  return (
    <>
      <Navigation />
      <main className="pt-28 pb-28 lg:pt-36">
        <div className="site-col grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
          <header className="max-w-xl space-y-4">
            <p className="text-sm text-foreground/50">
              2026 <span className="px-1 text-foreground/25">|</span> Playground
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Dating App for Dogs</h1>
            <p className="text-lg leading-snug text-foreground/65 text-pretty">
              Sniffr, a swipe-to-match app for dogs. Owners browse nearby pups by breed, distance, and favorite activities, then match for
              park dates.
            </p>
            <p className="text-sm text-foreground/55">Drag a card or tap the buttons. Some likes are matches.</p>
            <a
              href={SNIFFR_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-85"
            >
              Open the full prototype
            </a>
          </header>
          <div className="mx-auto w-full max-w-[340px]">
            <SniffrDemo playing />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
