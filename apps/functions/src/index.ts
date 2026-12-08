import { timingSafeEqual } from "node:crypto"
import {
  IDLE_CLOSE_AFTER_MS,
  closeIdleConversation,
  listIdleConversations,
} from "@buzzlidesk/db"
import { waitUntil } from "@neon/functions"
import { parseTriggerDelivery } from "@neon/functions/triggers"

/**
 * The `jobs` Neon Function (docs/TECH-STACK.md section 9). One function,
 * routed by path. Ingest and suggested questions arrive with milestone 2;
 * auto-close is live.
 */

type Route = "trigger" | "app"

const routes: Record<string, Route> = {
  "/triggers/source-uploaded": "trigger",
  "/triggers/auto-close": "trigger",
  "/ingest/text": "app",
  "/suggested-questions": "app",
}

function hasBearerSecret(request: Request): boolean {
  const secret = process.env.FUNCTIONS_SECRET
  const header = request.headers.get("authorization")
  if (!secret || !header?.startsWith("Bearer ")) return false
  const given = Buffer.from(header.slice("Bearer ".length))
  const expected = Buffer.from(secret)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * Trigger routes accept a real Neon delivery (its invocation id header, which
 * Neon strips from client requests, must match the body) or the bearer secret
 * for a manual replay. App routes accept only the bearer secret.
 */
async function authorize(
  request: Request,
  route: Route,
): Promise<
  { ok: true; invocationId: string } | { ok: false; response: Response }
> {
  if (hasBearerSecret(request)) return { ok: true, invocationId: "manual" }
  if (route === "trigger") {
    const parsed = await parseTriggerDelivery(request)
    if (parsed.ok) {
      return { ok: true, invocationId: parsed.invocation.invocationId }
    }
    if (parsed.error === "invalid_body") {
      return {
        ok: false,
        response: new Response("Bad request", { status: 400 }),
      }
    }
  }
  return { ok: false, response: new Response("Unauthorized", { status: 401 }) }
}

const AUTO_CLOSE_BATCH = 100

/**
 * Closes every open conversation with no messages for 24 hours (PRD Flow C).
 * Triggers are at-least-once and each close re-checks under a row lock, so
 * overlapping or repeated runs close each conversation once.
 *
 * The widget learns about the close by refetching (TECH-STACK section 7) until
 * realtime publishing lands in milestone 1; then each close also publishes to
 * the conversation and workspace rooms, after it is saved.
 */
async function autoClose(invocationId: string): Promise<void> {
  const started = Date.now()
  const now = new Date()
  const cutoff = new Date(now.getTime() - IDLE_CLOSE_AFTER_MS)
  let closed = 0
  let skipped = 0
  let failed = 0

  for (;;) {
    const batch = await listIdleConversations(cutoff, AUTO_CLOSE_BATCH)
    let progressed = false
    for (const { id, workspaceId } of batch) {
      try {
        const result = await closeIdleConversation(workspaceId, id, cutoff, now)
        if (result) {
          closed++
          progressed = true
        } else {
          skipped++
        }
      } catch (error) {
        failed++
        console.error(
          JSON.stringify({
            job: "auto-close",
            invocationId,
            conversationId: id,
            error: String(error),
          }),
        )
      }
    }
    // Stop on a short batch, or when a batch closed nothing (every row in it
    // failed or was skipped), so a stuck row can't loop forever.
    if (batch.length < AUTO_CLOSE_BATCH || !progressed) break
  }

  console.log(
    JSON.stringify({
      job: "auto-close",
      invocationId,
      cutoff: cutoff.toISOString(),
      closed,
      skipped,
      failed,
      ms: Date.now() - started,
    }),
  )
}

export default {
  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname
    const route = routes[path]
    if (!route) return new Response("Not found", { status: 404 })
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 })
    }
    const auth = await authorize(request, route)
    if (!auth.ok) return auth.response

    if (path === "/triggers/auto-close") {
      waitUntil(
        autoClose(auth.invocationId).catch((error: unknown) => {
          console.error(
            JSON.stringify({
              job: "auto-close",
              invocationId: auth.invocationId,
              error: String(error),
            }),
          )
        }),
      )
      return new Response("Accepted", { status: 202 })
    }
    return new Response("Not implemented", { status: 501 })
  },
}
