import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type HeroContent = {
  trust: { icons: ReactNode[]; label: string }
  headline: [string, string]
  subhead: string
  cta: { label: string; href: string }
}

/** How far each avatar lifts on hover, in order. */
const LIFT = [
  "motion-safe:hover:-translate-y-0.5",
  "motion-safe:hover:-translate-y-1",
  "motion-safe:hover:-translate-y-0.5",
]
const STACK = ["z-[1]", "z-[2]", "z-[4]"]

function TrustRow({ icons, label }: HeroContent["trust"]) {
  return (
    <div
      style={{ ["--d" as string]: "0.05s" }}
      className="animate-reveal mb-[clamp(16px,2.5vh,26px)] inline-flex items-center [--trust:clamp(36px,4.5vw,42px)] motion-reduce:animate-none max-[420px]:[--trust:34px]"
    >
      {icons.map((icon, i) => (
        <span
          key={i}
          aria-hidden
          className={cn(
            "border-trust-edge bg-pill relative size-(--trust) shrink-0 rounded-full border p-[5px] transition-transform duration-[350ms]",
            i > 0 && "-ml-[calc(var(--trust)*0.42)]",
            STACK[i],
            LIFT[i],
          )}
        >
          <span className="bg-paper grid size-full place-items-center rounded-full text-[calc(var(--trust)*0.34)] text-[#111]">
            {icon}
          </span>
        </span>
      ))}
      <span className="border-trust-edge bg-pill text-trust-ink relative z-[3] -ml-[calc(var(--trust)*0.42)] inline-flex h-(--trust) items-center rounded-full border pr-4 pl-[calc(var(--trust)*0.58)] text-[clamp(12px,1.4vw,13.5px)] font-medium whitespace-nowrap max-[720px]:text-xs">
        {label}
      </span>
    </div>
  )
}

export function Hero({ content }: { content: HeroContent }) {
  return (
    <section className="relative z-[1] flex w-full max-w-[900px] flex-1 flex-col items-center justify-center text-center">
      <TrustRow {...content.trust} />

      <h1 className="font-display text-paper text-[clamp(28px,6.2vw,80px)] leading-[1.12] font-normal tracking-[-0.02em] [text-shadow:0_2px_24px_rgb(0_0_0/0.35)] max-[720px]:text-[clamp(26px,9vw,52px)] max-[720px]:leading-[1.05] max-[720px]:tracking-[-0.03em] max-[420px]:leading-[1.04] max-[420px]:tracking-[-0.035em]">
        {content.headline.map((line, i) => (
          <span
            key={line}
            style={{ ["--d" as string]: i === 0 ? "0.12s" : "0.3s" }}
            className="animate-headline block overflow-hidden whitespace-nowrap motion-reduce:animate-none"
          >
            {line}
          </span>
        ))}
      </h1>

      <p
        style={{ ["--d" as string]: "0.28s" }}
        className="animate-reveal text-subhead/80 mt-[clamp(12px,2vh,20px)] max-w-[min(500px,92%)] text-[clamp(calc(13.5px+2pt),calc(1.55vw+2pt),calc(16.5px+2pt))] leading-[1.55] font-normal motion-reduce:animate-none"
      >
        {content.subhead}
      </p>

      <Button
        variant="glow"
        size="cta"
        style={{ ["--d" as string]: "0.4s" }}
        className="animate-reveal-pulse mt-[clamp(18px,3vh,30px)] motion-reduce:animate-none"
        nativeButton={false}
        render={<Link href={content.cta.href} />}
      >
        {content.cta.label}
      </Button>
    </section>
  )
}
