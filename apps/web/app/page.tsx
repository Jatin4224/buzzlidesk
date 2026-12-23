import { BookOpenText, Bot, UserRound } from "lucide-react"

import { BackgroundVideo } from "@/components/landing/background-video"
import { Hero, type HeroContent } from "@/components/landing/hero"
import { SiteHeader } from "@/components/landing/site-header"
import { StatsRow, type Stat } from "@/components/landing/stats-row"

// The pitch: the agent answers visitors so the owner doesn't have to sit in the
// inbox all day (docs/PRD.md section 1). It answers only from the owner's docs
// and hands off when it isn't sure. Stats are the PRD's v1 goals (sections 3
// and 5), not measured numbers.
const HERO: HeroContent = {
  trust: {
    icons: [
      <BookOpenText key="docs" className="size-[1.2em]" strokeWidth={2.25} />,
      <Bot key="agent" className="size-[1.2em]" strokeWidth={2.25} />,
      <UserRound key="human" className="size-[1.2em]" strokeWidth={2.25} />,
    ],
    label: "Answers from your docs, around the clock",
  },
  headline: ["Stop Answering", "The Same Questions"],
  subhead:
    "BuzzliDesk's AI agent answers your visitors from your own docs, day and night, and only calls you in when someone really needs a person.",
  cta: { label: "Get Started", href: "/auth/sign-up" },
}

const STATS: Stat[] = [
  {
    glyph: "*",
    to: 24,
    suffix: "/7",
    decimals: 0,
    label: "Answering, even while you sleep",
  },
  {
    glyph: "<",
    to: 2,
    suffix: "s",
    decimals: 0,
    label: "Until the first word of a reply",
  },
  {
    glyph: "#",
    to: 10,
    suffix: " min",
    decimals: 0,
    label: "From sign-up to live widget",
  },
  {
    glyph: "%",
    to: 100,
    suffix: "%",
    decimals: 0,
    label: "Answers from your own docs",
  },
]

export default function LandingPage() {
  return (
    <div className="bg-ink text-paper relative min-h-dvh overflow-x-clip">
      <BackgroundVideo />
      <main className="flex min-h-dvh flex-col items-center px-[clamp(14px,3vw,32px)] py-[clamp(16px,2.4vh,28px)]">
        <SiteHeader />
        <Hero content={HERO} />
        <StatsRow stats={STATS} />
      </main>
    </div>
  )
}
