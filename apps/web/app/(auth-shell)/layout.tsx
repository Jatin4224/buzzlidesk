import { AuthVideoPanel } from "@/components/auth/auth-video-panel"
import { BrandLink } from "@/components/auth/brand-link"

/**
 * The shared two-column frame for every auth page and onboarding (login-02).
 * Static: no cookies or session reads here, so it prerenders and the logo
 * and video stay mounted while moving between auth pages. No query provider:
 * only onboarding needs TanStack Query, and it brings its own.
 */
export default function AuthShellLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh scheme-light-dark lg:grid-cols-2">
      <main className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <BrandLink />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </main>
      <div aria-hidden className="bg-muted relative hidden lg:block">
        <AuthVideoPanel />
      </div>
    </div>
  )
}
