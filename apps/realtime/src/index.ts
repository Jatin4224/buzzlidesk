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

/** The room types in `/parties/{type}/{id}`. */
const ROOM_TYPES = ["conversation", "workspace"]

export default {
  async fetch(request, env) {
    // PartyServer looks the type up in a plain object, so a name such as
    // "constructor" would crash it. Only pass on the types we define.
    const [prefix, type] = new URL(request.url).pathname
      .split("/")
      .filter(Boolean)
    if (prefix !== "parties" || !type || !ROOM_TYPES.includes(type)) {
      return new Response("Not found", { status: 404 })
    }

    const response = await routePartykitRequest(request, env, {
      // Realtime-token checks arrive in milestone 1. Until then, refuse every
      // connection and publish so nothing is reachable without auth.
      onBeforeConnect: () => new Response("Unauthorized", { status: 401 }),
      onBeforeRequest: () => new Response("Unauthorized", { status: 401 }),
    })
    return response ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
