import { NextResponse, type NextRequest } from "next/server"
import { AuthUnavailableError, auth, readSessionUser } from "@/lib/auth/server"

const SIGN_IN = "/auth/sign-in"
const SESSION_COOKIE = "__Secure-neon-auth.session_token"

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
  loginUrl: SIGN_IN,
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

/**
 * The middleware redirects to sign-in both when the session is invalid and
 * when Neon Auth couldn't be asked. For a request that carries a session,
 * check which one it was, so an outage never looks like a sign-out.
 */
async function isAuthOutage(request: NextRequest, response: NextResponse) {
  const location = response.headers.get("location")
  if (!location || !request.cookies.has(SESSION_COOKIE)) return false
  if (new URL(location, request.url).pathname !== SIGN_IN) return false
  try {
    await readSessionUser()
    return false
  } catch (error) {
    if (error instanceof AuthUnavailableError) return true
    throw error
  }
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
  const response = await ownerAuth(request)
  if (await isAuthOutage(request, response)) {
    return new NextResponse(
      "We can't check your sign-in right now. Please refresh in a minute.",
      {
        status: 503,
        headers: { "Retry-After": "30", "Cache-Control": "no-store" },
      },
    )
  }
  return response
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|rpc(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|txt|xml)$).*)",
  ],
}
