import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Violet Hyun · Product Designer",
  robots: { index: false },
}

export default function LockedLayout({ children }: { children: React.ReactNode }) {
  return children
}
