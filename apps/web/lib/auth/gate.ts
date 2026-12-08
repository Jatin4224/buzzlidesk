import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { client } from "@/lib/orpc/client"
import { readSessionUser, type SessionUser } from "./server"

/**
 * Server-side page gates. Each reads cookies, so call them only inside a
 * <Suspense> boundary (cacheComponents). All are cached per request.
 *
 * The gates ask the API (the in-process oRPC client) rather than the
 * database, so pages and procedures share one auth and workspace rule.
 */

export type { SessionUser }

/**
 * The signed-in user, or null when there is no session. Throws when Neon
 * Auth is unreachable, so the route's error boundary shows instead of a
 * false sign-out.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Stop prerendering before reading the session: otherwise the prerender's
  // pending cookies() rejection would surface as an auth failure instead of
  // deferring to request time.
  await connection()
  return readSessionUser()
})

type GateErrorCode = "UNAUTHORIZED" | "EMAIL_NOT_VERIFIED" | "NO_WORKSPACE"

/**
 * The contract error code a procedure threw, or null for anything else.
 * Duck-typed: the server client may come from another module graph
 * (instrumentation), so `instanceof ORPCError` is unreliable here.
 */
function gateErrorCode(error: unknown): GateErrorCode | null {
  if (typeof error !== "object" || error === null) return null
  const { code, defined } = error as { code?: unknown; defined?: unknown }
  if (defined !== true) return null
  return code === "UNAUTHORIZED" ||
    code === "EMAIL_NOT_VERIFIED" ||
    code === "NO_WORKSPACE"
    ? code
    : null
}

async function verifyUrl() {
  const user = await getSessionUser()
  if (!user) return "/auth/sign-in"
  return `/auth/verify?email=${encodeURIComponent(user.email)}`
}

/** Dashboard pages: a verified owner with a workspace, or a redirect. */
export const requireOwner = cache(async () => {
  await connection()
  let code: GateErrorCode
  try {
    return await client.me.get()
  } catch (error) {
    const defined = gateErrorCode(error)
    if (!defined) throw error
    code = defined
  }
  if (code === "UNAUTHORIZED") redirect("/auth/sign-in")
  if (code === "EMAIL_NOT_VERIFIED") redirect(await verifyUrl())
  redirect("/onboarding")
})

/** Onboarding: a verified user who has no workspace yet, or a redirect. */
export const requireVerifiedWithoutWorkspace = cache(async () => {
  await connection()
  let status: Awaited<ReturnType<typeof client.onboarding.status>>
  try {
    status = await client.onboarding.status()
  } catch (error) {
    const code = gateErrorCode(error)
    if (code === "UNAUTHORIZED") redirect("/auth/sign-in")
    if (code === "EMAIL_NOT_VERIFIED") redirect(await verifyUrl())
    throw error
  }
  if (status.workspace) redirect("/dashboard")
  return status.user
})

/** Auth pages: send a verified, signed-in user onward; otherwise return. */
export async function redirectIfSignedIn(): Promise<void> {
  await connection()
  let status: Awaited<ReturnType<typeof client.onboarding.status>>
  try {
    status = await client.onboarding.status()
  } catch (error) {
    const code = gateErrorCode(error)
    // Signed out or unverified: stay on the auth page.
    if (code === "UNAUTHORIZED" || code === "EMAIL_NOT_VERIFIED") return
    throw error
  }
  redirect(status.workspace ? "/dashboard" : "/onboarding")
}
