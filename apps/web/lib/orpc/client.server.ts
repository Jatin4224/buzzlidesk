import "server-only"
import { headers } from "next/headers"
import { createRouterClient } from "@orpc/server"
import { router } from "./router"
import type { Client } from "./client"

/** In-process client for server components: no HTTP, same auth checks. */
globalThis.$client = createRouterClient(router, {
  context: async () => ({ headers: await headers() }),
}) satisfies Client
