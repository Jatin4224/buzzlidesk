import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import type { Metadata } from "next"
import { Suspense } from "react"

import {
  OverviewWelcome,
  OverviewWelcomeSkeleton,
} from "@/components/dashboard/overview-welcome"
import { requireOwner } from "@/lib/auth/gate"
import { orpc } from "@/lib/orpc/query"
import { getServerQueryClient } from "@/lib/orpc/server-query"

export const metadata: Metadata = {
  title: "Overview",
}

export default function OverviewPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      <Suspense fallback={<OverviewWelcomeSkeleton />}>
        <Overview />
      </Suspense>
    </div>
  )
}

async function Overview() {
  // requireOwner is cached per request, so the layout and page share one
  // me.get call; seed the query cache with it instead of fetching again.
  const me = await requireOwner()
  const queryClient = getServerQueryClient()
  queryClient.setQueryData(orpc.me.get.queryKey(), me)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <OverviewWelcome />
    </HydrationBoundary>
  )
}
