import "server-only"
import { cache } from "react"
import { makeQueryClient } from "./query-client"

/** The per-request QueryClient that server components prefetch into. */
export const getServerQueryClient = cache(makeQueryClient)
