import { QueryClient } from "@tanstack/react-query"
import { createHydrationOptions } from "@orpc/tanstack-query"

const hydration = createHydrationOptions()

/** One QueryClient factory for the server (per request) and the browser (singleton). */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60 * 1000 },
      dehydrate: hydration.dehydrate,
      hydrate: hydration.hydrate,
    },
  })
}
