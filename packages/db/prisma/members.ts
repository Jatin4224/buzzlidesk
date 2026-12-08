import { isUniqueConstraintViolation } from "@prisma/orm-family-sql/errors"
import { db } from "./db"

export type WorkspaceSummary = { id: string; name: string }

export type Membership = {
  memberId: string
  role: string
  workspace: WorkspaceSummary
}

/**
 * The owner's membership, looked up by Neon Auth user id. This is how a
 * session becomes a `workspaceId`: callers take the id from here (via the
 * procedure context), never from client input.
 */
export async function findMembershipByUserId(
  userId: string,
): Promise<Membership | null> {
  // One query: the member row with its workspace loaded through the relation.
  const member = await db.orm.public.Member.select("id", "role")
    .include("workspace", (workspace) => workspace.select("id", "name"))
    .where({ userId })
    .first()
  if (!member?.workspace) return null

  const { id, name } = member.workspace
  return { memberId: member.id, role: member.role, workspace: { id, name } }
}

/**
 * Creates a workspace and makes `userId` its owner, in one transaction.
 * Idempotent: a user who already has a membership gets it back with
 * `created: false`. Two concurrent calls for the same user race on
 * `Member.userId @unique`; the loser's transaction rolls back (taking its
 * workspace row with it) and it returns the winner's workspace instead.
 */
export async function createWorkspaceWithOwner(
  userId: string,
  name: string,
): Promise<{ workspace: WorkspaceSummary; created: boolean }> {
  const existing = await findMembershipByUserId(userId)
  if (existing) return { workspace: existing.workspace, created: false }

  try {
    const workspace = await db.transaction(async (tx) => {
      const row = await tx.orm.public.Workspace.create({ name })
      await tx.orm.public.Member.create({
        workspaceId: row.id,
        userId,
        role: "owner",
      })
      return { id: row.id, name: row.name }
    })
    return { workspace, created: true }
  } catch (error) {
    if (!isUniqueViolation(error)) throw error
    const winner = await findMembershipByUserId(userId)
    if (!winner) throw error
    return { workspace: winner.workspace, created: false }
  }
}

/** Unique violations may arrive wrapped, so walk the `cause` chain. */
function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error
  for (let depth = 0; current && depth < 5; depth++) {
    if (isUniqueConstraintViolation(current)) return true
    if (
      typeof current === "object" &&
      ((current as { code?: unknown }).code === "23505" ||
        (current as { sqlState?: unknown }).sqlState === "23505")
    ) {
      return true
    }
    current = (current as { cause?: unknown }).cause
  }
  return false
}
