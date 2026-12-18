"use client"

import { useEffect } from "react"
import { applyTheme } from "@/components/theme-toggle"

/** The site is always in light mode (no night mode). */
export function AutoTheme() {
  useEffect(() => {
    applyTheme(0)
  }, [])
  return null
}
