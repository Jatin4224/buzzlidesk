import "server-only"
import { createORPCErrorConstructorMap } from "@orpc/contract"
import { implement, ORPCError } from "@orpc/server"
import {
  OWNER_ERRORS,
  USER_ERRORS,
  contract,
} from "@buzzlidesk/shared/contract"
import {
  createWorkspaceWithOwner,
  findMembershipByUserId,
} from "@buzzlidesk/db"
import { AuthUnavailableError, readSessionUser } from "@/lib/auth/server"

export type InitialContext = { headers: Headers }

export const os = implement(contract).$context<InitialContext>()

// Router-level middleware sees the union of every procedure error map
// (including health, which has none), so build the typed constructors from
// the contract maps directly. A thrown ORPCError whose code is in the
// procedure contract is reconciled as a defined error by oRPC.
const userErrors = createORPCErrorConstructorMap(USER_ERRORS)
const ownerErrors = createORPCErrorConstructorMap(OWNER_ERRORS)

/**
 * A signed-in owner whose email is verified. Adds `user`.
 * The session is read from the request cookies through next/headers.
 */
export const userProcedure = os.use(async ({ next }) => {
  let user
  try {
    user = await readSessionUser()
  } catch (error) {
    // An auth outage is not a sign-out: answer 503, not 401.
    if (error instanceof AuthUnavailableError) {
      throw new ORPCError("SERVICE_UNAVAILABLE", {
        message: "Sign-in is temporarily unavailable. Try again shortly.",
        cause: error,
      })
    }
    throw error
  }
  if (!user) throw userErrors.UNAUTHORIZED()
  if (!user.emailVerified) throw userErrors.EMAIL_NOT_VERIFIED()

  const { id, name, email, image } = user
  return next({ context: { user: { id, name, email, image } } })
})

/**
 * A verified owner with a workspace. Adds `workspaceId` and `workspace`.
 * This is the only place a dashboard request gets its workspace id.
 */
export const ownerProcedure = userProcedure.use(async ({ context, next }) => {
  const membership = await findMembershipByUserId(context.user.id)
  if (!membership) throw ownerErrors.NO_WORKSPACE()
  return next({
    context: {
      workspaceId: membership.workspace.id,
      workspace: membership.workspace,
    },
  })
})

export const router = os.router({
  health: os.health.handler(() => ({ ok: true as const })),

  me: {
    get: ownerProcedure.me.get.handler(({ context }) => ({
      user: context.user,
      workspace: context.workspace,
    })),
  },

  onboarding: {
    status: userProcedure.onboarding.status.handler(async ({ context }) => {
      const membership = await findMembershipByUserId(context.user.id)
      return { user: context.user, workspace: membership?.workspace ?? null }
    }),

    createWorkspace: userProcedure.onboarding.createWorkspace.handler(
      async ({ context, input }) =>
        createWorkspaceWithOwner(context.user.id, input.name),
    ),
  },
})

export type Router = typeof router
