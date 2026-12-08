import { BookOpenText, Bot, UserRound } from "lucide-react"

import { BackgroundVideo } from "@/components/landing/background-video"
import { Hero, type HeroContent } from "@/components/landing/hero"
import { SiteHeader } from "@/components/landing/site-header"
import { StatsRow, type Stat } from "@/components/landing/stats-row"

// Copy follows docs/PRD.md: the agent answers only from the knowledge base and
// hands off to a person when it isn't sure. Stats are the PRD's v1 targets
// (sections 3 and 5), not measured numbers.
const HERO: HeroContent = {
  trust: {
    icons: [
      <BookOpenText key="docs" className="size-[1.2em]" strokeWidth={2.25} />,
      <Bot key="agent" className="size-[1.2em]" strokeWidth={2.25} />,
      <UserRound key="human" className="size-[1.2em]" strokeWidth={2.25} />,
    ],
    label: "Your docs, your agent, your team",
  },
  headline: ["Support That", "Knows Its Limits"],
  subhead:
    "Paste one snippet and your site gets a chat agent that answers only from your docs, and brings you in the moment it isn't sure.",
  cta: { label: "Get Started", href: "/dashboard" },
}

const STATS: Stat[] = [
  {
    glyph: "<",
    to: 2,
    suffix: "s",
    decimals: 0,
    label: "To the first streamed word",
  },
  {
    glyph: "*",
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
  {
    glyph: "#",
    to: 1,
    suffix: " snippet",
    decimals: 0,
    label: "To install on any site",
  },
]

export default function LandingPage() {
  return (
    <div className="bg-ink text-paper relative h-dvh overflow-hidden">
      <BackgroundVideo />
      <main className="flex h-full flex-col items-center px-[clamp(14px,3vw,32px)] py-[clamp(16px,2.4vh,28px)]">
        <SiteHeader />
        <Hero content={HERO} />
        <StatsRow stats={STATS} />
      </main>
    </div>
  )
}
