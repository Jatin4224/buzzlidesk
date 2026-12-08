import { NextResponse, type NextRequest } from "next/server"
import { auth } from "@/lib/auth/server"

/**
 * Owner pages (/dashboard, /onboarding) need a Neon Auth session; the
 * middleware redirects to sign-in without one. It also completes OAuth and
 * magic-link callbacks (`?neon_auth_session_verifier=`) on whatever path they
 * land on (they land on /dashboard or /onboarding). /api and /rpc are outside
 * the matcher: every procedure authenticates itself, and /api/auth is the
 * auth route handler, so neither needs this extra session round trip.
 * The proxy never checks emailVerified; page gates and procedures do.
 */
const ownerAuth = auth.middleware({
  loginUrl: "/auth/sign-in",
  publicRoutes: ["/", "/auth"],
})

function isWidgetPath(pathname: string) {
  return (
    pathname === "/widget" ||
    pathname.startsWith("/widget/") ||
    pathname === "/embed" ||
    pathname.startsWith("/embed/") ||
    pathname.startsWith("/embed.")
  )
}

export async function proxy(request: NextRequest) {
  if (isWidgetPath(request.nextUrl.pathname)) {
    // The widget iframe never uses owner auth.
    // TODO(milestone: widget): set the per-workspace
    // `Content-Security-Policy: frame-ancestors` here, built from the
    // workspace's allowed domains (exact host, any port; 'none' when empty;
    // localhost outside production). See docs/TECH-STACK.md section 6.
    return NextResponse.next()
  }
  return ownerAuth(request)
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|rpc(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|txt|xml)$).*)",
  ],
}
