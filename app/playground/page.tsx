import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Playground } from "@/components/playground/playground"

export const metadata: Metadata = {
  title: "Playground · Violet Hyun",
  description: "Experiments and side projects, each with its own soundtrack. Turn on the sound and pick one.",
}

export default function PlaygroundPage() {
  return (
    <>
      <Navigation />
      <main>
        <Playground />
      </main>
      <Footer />
    </>
  )
}
