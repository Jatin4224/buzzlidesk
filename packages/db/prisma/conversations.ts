import { and } from "@prisma/orm-postgres/orm-client"
import { db } from "./db"

/** PRD Flow C: an open conversation with no messages for this long closes. */
export const IDLE_CLOSE_AFTER_MS = 24 * 60 * 60 * 1000

/** The system notice saved when a conversation closes (PRD Flow C, "Closing"). */
export const CLOSED_NOTICE =
  "This conversation has ended. Send a message to start a new one."

/**
 * Open conversations whose last message is older than `cutoff`, oldest first.
 *
 * This is the only cross-workspace read: it belongs to the auto-close job,
 * which has no session or visitor token. It returns ids only, and every write
 * goes through `closeIdleConversation`, which takes the workspace id.
 */
export async function listIdleConversations(cutoff: Date, limit: number) {
  return db.orm.public.Conversation.select("id", "workspaceId")
    .where((c) => and(c.state.neq("closed"), c.lastMessageAt.lt(cutoff)))
    .orderBy((c) => c.lastMessageAt.asc())
    .limit(limit)
    .all()
}

/**
 * Closes one conversation if it is still open and still idle past `cutoff`,
 * and saves the closing notice as its next system message. The conversation
 * row is locked first, so a message saved concurrently either lands before
 * (and the conversation is no longer idle) or after (and sees it closed).
 * Returns null when there was nothing to close, so retries are harmless.
 */
export async function closeIdleConversation(
  workspaceId: string,
  conversationId: string,
  cutoff: Date,
  now: Date = new Date(),
) {
  return db.transaction(async (tx) => {
    const conversation = await tx.orm.public.Conversation.where({
      id: conversationId,
      workspaceId,
    })
      .forUpdate()
      .first()
    if (
      !conversation ||
      conversation.state === "closed" ||
      conversation.lastMessageAt >= cutoff
    ) {
      return null
    }

    const last = await tx.orm.public.Message.select("seq")
      .where({ conversationId, workspaceId })
      .orderBy((m) => m.seq.desc())
      .first()

    const message = await tx.orm.public.Message.create({
      conversationId,
      workspaceId,
      seq: (last?.seq ?? 0) + 1,
      author: "system",
      body: CLOSED_NOTICE,
    })

    await tx.orm.public.Conversation.where({
      id: conversationId,
      workspaceId,
    }).update({ state: "closed", closedAt: now, lastMessageAt: now })

    return { workspaceId, conversationId, message }
  })
}
