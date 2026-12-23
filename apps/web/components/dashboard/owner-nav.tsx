import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

import { NavUser } from "@/components/nav-user"
import { requireOwner } from "@/lib/auth/gate"
import { orpc } from "@/lib/orpc/query"
import { getServerQueryClient } from "@/lib/orpc/server-query"

/**
 * Session-dependent sidebar footer. Render inside <Suspense>: it reads the
 * session and redirects anyone who isn't a signed-in owner.
 */
export async function OwnerNav() {
  // requireOwner is cached per request, so the layout and page share one
  // me.get call; seed the query cache with it instead of fetching again.
  const me = await requireOwner()
  const queryClient = getServerQueryClient()
  queryClient.setQueryData(orpc.me.get.queryKey(), me)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NavUser />
    </HydrationBoundary>
  )
}
