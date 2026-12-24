import { AuthShowcase } from "@/components/auth/auth-showcase"
import { AuthVideoPanel } from "@/components/auth/auth-video-panel"
import { BrandLink } from "@/components/auth/brand-link"
import { Card, CardContent } from "@/components/ui/card"

/**
 * The shared two-column frame for every auth page and onboarding: the form in
 * a card on the landing page's black stage, the video and pitch beside it.
 * Always dark (`dark` scopes the theme tokens), like the landing page.
 * Static: no cookies or session reads here, so it prerenders and the logo,
 * card and video stay mounted while moving between auth pages. No query
 * provider: only onboarding needs TanStack Query, and it brings its own.
 */
export default function AuthShellLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="dark bg-ink text-foreground grid min-h-svh scheme-dark lg:grid-cols-2">
      <main className="flex flex-col gap-6 p-4 sm:p-6 md:p-8">
        <div className="animate-slide-down flex justify-center motion-reduce:animate-none md:justify-start">
          <BrandLink />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Card variant="stage" className="w-full max-w-[420px]">
            <CardContent>{children}</CardContent>
          </Card>
        </div>
      </main>
      <div aria-hidden className="sticky top-0 hidden h-svh p-3 pl-0 lg:block">
        <div className="border-trust-edge/25 relative size-full overflow-hidden rounded-xl border">
          <AuthVideoPanel />
          <div className="from-ink/55 to-ink/70 absolute inset-0 bg-linear-to-b via-transparent" />
          <AuthShowcase />
        </div>
      </div>
    </div>
  )
}
