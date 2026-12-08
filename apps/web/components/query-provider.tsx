"use client"

import { QueryClientProvider, type QueryClient } from "@tanstack/react-query"

import { registerBrowserQueryClient } from "@/components/query-cache"
import { makeQueryClient } from "@/lib/orpc/query-client"

export { clearBrowserQueryCache } from "@/components/query-cache"

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  // Server render: a fresh client per request. Browser: one shared client.
  if (typeof window === "undefined") return makeQueryClient()
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient()
    registerBrowserQueryClient(browserQueryClient)
  }
  return browserQueryClient
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient()
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
