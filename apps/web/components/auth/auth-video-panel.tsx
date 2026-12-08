"use client"

import { useSyncExternalStore } from "react"

import { HERO_VIDEO_URL } from "@/components/landing/video-source"

const DESKTOP = "(min-width: 1024px)"
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const queries = [
    window.matchMedia(DESKTOP),
    window.matchMedia(REDUCED_MOTION),
  ]
  for (const q of queries) q.addEventListener("change", onChange)
  return () => {
    for (const q of queries) q.removeEventListener("change", onChange)
  }
}

/** "off" on the server and on phones, so no <video> (and no MP4) there. */
function getSnapshot(): "off" | "still" | "play" {
  if (!window.matchMedia(DESKTOP).matches) return "off"
  return window.matchMedia(REDUCED_MOTION).matches ? "still" : "play"
}

function getServerSnapshot() {
  return "off" as const
}

/**
 * The landing video behind the auth forms. Mounted only at lg+ after
 * hydration; under reduced motion it shows the first frame, paused.
 */
export function AuthVideoPanel() {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  if (mode === "off") return null

  return (
    <video
      key={mode}
      className="pointer-events-none absolute inset-0 size-full object-cover"
      autoPlay={mode === "play"}
      muted
      loop
      playsInline
      // Autoplay loads the video regardless. The paused still needs a nonzero
      // start time so Safari paints a frame from metadata alone.
      preload={mode === "play" ? undefined : "metadata"}
      src={mode === "play" ? HERO_VIDEO_URL : `${HERO_VIDEO_URL}#t=0.1`}
    />
  )
}
