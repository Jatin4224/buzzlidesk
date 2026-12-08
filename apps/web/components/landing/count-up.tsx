"use client"

import { useEffect, useRef, useState } from "react"

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

type CountUpProps = {
  to: number
  decimals: number
  suffix: string
  /** Position in the row: staggers the start and lengthens the run. */
  index: number
}

/** Counts from 0 to `to` once, when it first scrolls a quarter into view. */
export function CountUp({ to, decimals, suffix, index }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let frame = 0
    let timer = 0
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => setValue(to))
      return () => cancelAnimationFrame(frame)
    }

    const duration = 1500 + index * 80
    const offset = 480 + index * 90

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        timer = window.setTimeout(() => {
          const start = performance.now()
          const tick = (now: number) => {
            const t = Math.min((now - start) / duration, 1)
            setValue(to * easeOutCubic(t))
            if (t < 1) frame = requestAnimationFrame(tick)
          }
          frame = requestAnimationFrame(tick)
        }, offset)
      },
      { threshold: 0.25 },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [to, index])

  return (
    <span ref={ref} className="tabular-nums">
      {value.toFixed(decimals)}
      {suffix}
    </span>
  )
}
