"use client"

import dynamic from "next/dynamic"

/** The full-screen Along XR walk. WebGL only runs in the browser, so it loads client-side. */
const AlongExperience = dynamic(() => import("@/components/along-xr/experience/AlongExperience"), { ssr: false })

export default function Page() {
  return (
    <>
      {/* The experience fills the screen; the site's Mini Violet waits outside it. */}
      <style>{"[data-violet-gpt]{display:none!important}"}</style>
      <AlongExperience />
    </>
  )
}
