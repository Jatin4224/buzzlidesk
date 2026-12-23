"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * A visible countdown in whole seconds, e.g. for "Resend code". Reads the
 * clock only in effects and event handlers, so it is safe to prerender.
 */
export function useCooldown(seconds: number, startImmediately = false) {
  const [remaining, setRemaining] = useState(startImmediately ? seconds : 0)
  const endsAt = useRef<number | null>(null)
  const active = remaining > 0

  useEffect(() => {
    if (!active) return
    endsAt.current ??= Date.now() + seconds * 1000
    const id = window.setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil(((endsAt.current ?? 0) - Date.now()) / 1000),
      )
      setRemaining(left)
      if (left === 0) {
        endsAt.current = null
        window.clearInterval(id)
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [active, seconds])

  const start = useCallback(() => {
    endsAt.current = Date.now() + seconds * 1000
    setRemaining(seconds)
  }, [seconds])

  return { remaining, active, start }
}
