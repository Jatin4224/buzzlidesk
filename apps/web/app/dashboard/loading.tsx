import { OverviewWelcomeSkeleton } from "@/components/dashboard/overview-welcome"

/** Same frame and header lines as the Overview page, so nothing jumps. */
export default function DashboardLoading() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      <OverviewWelcomeSkeleton />
    </div>
  )
}
