import { routePartykitRequest, Server } from "partyserver"

/**
 * Real-time delivery (docs/TECH-STACK.md section 7). PartyKit only delivers:
 * every event is saved to Postgres by the web app before it is published here.
 */

/** Room = conversation id. Messages, streamed agent text, typing and state changes. */
export class Conversation extends Server<Env> {
  static override options = { hibernate: true }
}

/** Room = workspace id. Inbox updates and notifications, for the owner only. */
export class Workspace extends Server<Env> {
  static override options = { hibernate: true }
}

export default {
  async fetch(request, env) {
    const response = await routePartykitRequest(request, env, {
      // Realtime-token checks arrive in milestone 1. Until then, refuse every
      // connection and publish so nothing is reachable without auth.
      onBeforeConnect: () => new Response("Unauthorized", { status: 401 }),
      onBeforeRequest: () => new Response("Unauthorized", { status: 401 }),
    })
    return response ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
