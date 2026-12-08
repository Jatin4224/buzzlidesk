import { timingSafeEqual } from "node:crypto"

/**
 * The `jobs` Neon Function (docs/TECH-STACK.md section 9). One function,
 * routed by path. Handlers arrive with their milestones: ingest and
 * suggested questions in milestone 2, auto-close in milestone 4.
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

function isAuthorized(request: Request, route: Route): boolean {
  // Neon strips client-sent X-Neon-* headers, so this one only comes from a real trigger.
  if (
    route === "trigger" &&
    request.headers.has("x-neon-trigger-invocation-id")
  ) {
    return true
  }
  return hasBearerSecret(request)
}

export default {
  async fetch(request: Request): Promise<Response> {
    const route = routes[new URL(request.url).pathname]
    if (!route) return new Response("Not found", { status: 404 })
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 })
    }
    if (!isAuthorized(request, route)) {
      return new Response("Unauthorized", { status: 401 })
    }
    return new Response("Not implemented", { status: 501 })
  },
}
