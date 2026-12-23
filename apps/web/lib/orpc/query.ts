import { createTanstackQueryUtils } from "@orpc/tanstack-query"
import { client } from "./client"

/** TanStack Query utils: `orpc.me.get.queryOptions()`, `.mutationOptions()`, keys. */
export const orpc = createTanstackQueryUtils(client)
