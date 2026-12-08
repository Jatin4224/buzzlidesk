import "server-only"
import { createNeonAuth, isAuthError } from "@neon/auth/next/server"

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to the repo-root .env.local (see docs/TECH-STACK.md section 6).`,
    )
  }
  return value
}

/** The Neon Auth server SDK: route handler, proxy middleware and `getSession()`. */
export const auth = createNeonAuth({
  baseUrl: requireEnv("NEON_AUTH_BASE_URL"),
  cookies: {
    secret: requireEnv("NEON_AUTH_COOKIE_SECRET"),
    // The signed session-data cookie answers getSession() without asking
    // Neon until it expires. Keep it short so a revoked session (a password
    // reset revokes every session) stops working within a minute.
    sessionDataTtl: 60,
  },
})

export type SessionUser = {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
}

/**
 * Neon Auth could not answer (network failure or a 5xx). This is not the same
 * as signed out: callers surface it as an error instead of redirecting.
 */
export class AuthUnavailableError extends Error {
  override name = "AuthUnavailableError"
}

/**
 * The signed-in user, or null when there is no session. Throws
 * `AuthUnavailableError` when Neon Auth is down, so an outage never looks
 * like a sign-out.
 */
export async function readSessionUser(): Promise<SessionUser | null> {
  let result: Awaited<ReturnType<typeof auth.getSession>>
  try {
    result = await auth.getSession()
  } catch (error) {
    // A typed 4xx auth error is a session problem; anything else is an outage.
    if (isAuthError(error) && !isServerStatus(error.status)) return null
    throw new AuthUnavailableError("Neon Auth is unavailable.", {
      cause: error,
    })
  }

  if (result.error) {
    if (isServerStatus(result.error.status)) {
      throw new AuthUnavailableError(
        `Neon Auth is unavailable (${result.error.status}).`,
        { cause: result.error },
      )
    }
    return null
  }

  const user = result.data?.user
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    emailVerified: user.emailVerified === true,
  }
}

function isServerStatus(status: unknown): boolean {
  return typeof status !== "number" || status === 0 || status >= 500
}
