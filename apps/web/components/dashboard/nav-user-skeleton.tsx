import { Skeleton } from "@/components/ui/skeleton"

/** Placeholder for the owner menu while the session streams in. */
export function NavUserSkeleton() {
  return (
    <div
      aria-hidden
      className="flex h-12 items-center gap-2 p-2 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0"
    >
      <Skeleton className="size-8 shrink-0 rounded-lg" />
      <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  )
}
