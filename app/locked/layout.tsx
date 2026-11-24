import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Vendelux · Violet Hyun",
  robots: { index: false },
}

export default function LockedLayout({ children }: { children: React.ReactNode }) {
  return children
}
