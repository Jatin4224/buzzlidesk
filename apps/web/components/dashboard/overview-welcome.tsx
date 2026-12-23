"use client"

import { useMeQuery } from "@/components/dashboard/use-me-query"
import { Skeleton } from "@/components/ui/skeleton"

/** Greets the owner with data read through the `me.get` owner procedure. */
export function OverviewWelcome() {
  const { query, redirecting } = useMeQuery()
  const { data } = query

  if (!data) {
    if (query.isError && !redirecting) {
      return (
        <p className="text-muted-foreground text-sm">
          Couldn&apos;t load your account. Refresh to try again.
        </p>
      )
    }
    return <OverviewWelcomeSkeleton />
  }

  const name = data.user.name.trim() || data.user.email

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h2 className="truncate text-2xl font-semibold tracking-tight">
        Welcome, {name}
      </h2>
      <p className="text-muted-foreground truncate text-sm">
        Workspace: {data.workspace.name}
      </p>
    </div>
  )
}

export function OverviewWelcomeSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-4 w-40 max-w-full" />
    </div>
  )
}
