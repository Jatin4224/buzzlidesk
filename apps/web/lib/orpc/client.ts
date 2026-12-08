import { createORPCClient, RECURSIVE_CLIENT_UNWRAP_KEYS } from "@orpc/client"
import { RPCLink } from "@orpc/client/fetch"
import type { ContractRouterClient } from "@orpc/contract"
import type { Contract } from "@buzzlidesk/shared/contract"

export type Client = ContractRouterClient<Contract>

declare global {
  // Set by lib/orpc/client.server.ts (loaded from instrumentation.ts) on the
  // server, so server components call procedures in-process, skipping HTTP.
  var $client: Client | undefined
}

let browserClient: Client | undefined

/**
 * Picks the client at call time, not at import time: the in-process server
 * client when one is registered, else (in the browser) the /rpc client.
 * Import order can't make the server fall back to HTTP.
 */
function resolveClient(): Client {
  if (globalThis.$client) return globalThis.$client
  if (typeof window === "undefined") {
    throw new Error(
      "The server oRPC client is not registered. instrumentation.ts must import lib/orpc/client.server.",
    )
  }
  browserClient ??= createORPCClient<Client>(new RPCLink({ url: "/rpc" }))
  return browserClient
}

/** A client-shaped proxy whose calls resolve the real client lazily. */
function lazyClient(path: readonly string[]): unknown {
  const call = (...rest: unknown[]) => {
    let target: unknown = resolveClient()
    for (const key of path) target = (target as Record<string, unknown>)[key]
    return (target as (...args: unknown[]) => unknown)(...rest)
  }
  const children = new Map<string, unknown>()
  return new Proxy(call, {
    get(target, key) {
      if (typeof key !== "string" || RECURSIVE_CLIENT_UNWRAP_KEYS.has(key)) {
        return Reflect.get(target, key)
      }
      let child = children.get(key)
      if (child === undefined) {
        child = lazyClient([...path, key])
        children.set(key, child)
      }
      return child
    },
  })
}

/** The oRPC client for server components and the browser alike. */
export const client = lazyClient([]) as Client
