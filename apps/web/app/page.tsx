import { BackgroundVideo } from "@/components/landing/background-video"
import { Hero, type HeroContent } from "@/components/landing/hero"
import { SiteHeader } from "@/components/landing/site-header"
import { StatsRow, type Stat } from "@/components/landing/stats-row"

const HERO: HeroContent = {
  trust: {
    icons: [
      <i key="ms" className="fa-brands fa-microsoft" />,
      <i key="amzn" className="fa-brands fa-amazon" />,
      <i key="g" className="fa-brands fa-google" />,
    ],
    label: "Trusted by 2000+ Enterprises",
  },
  headline: ["Intelligence", "Designed To Evolve"],
  subhead:
    "Build applications that reason, adapt and collaborate using a modular AI platform designed for production.",
  cta: { label: "Get Started", href: "/dashboard" },
}

const STATS: Stat[] = [
  { glyph: "<", to: 120, suffix: "ms", decimals: 0, label: "Inference Time" },
  { glyph: "%", to: 99.99, suffix: "%", decimals: 2, label: "Platform Uptime" },
  {
    glyph: "*",
    to: 24,
    suffix: "/7",
    decimals: 0,
    label: "Autonomous Runtime",
  },
  { glyph: "#", to: 2.4, suffix: "M", decimals: 1, label: "Context Windows" },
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
