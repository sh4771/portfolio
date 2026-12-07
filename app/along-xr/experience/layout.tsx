import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Experience Along XR · Violet Hyun",
  description: "A browser simulation of Along XR, an AR eyewear concept. Pointer and keys stand in for gaze, temple tap and head movement.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
