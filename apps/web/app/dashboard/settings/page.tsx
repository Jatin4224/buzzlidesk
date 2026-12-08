import { SettingsIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { ComingSoon } from "@/components/dashboard/coming-soon"
import { Skeleton } from "@/components/ui/skeleton"
import { requireOwner } from "@/lib/auth/gate"

export const metadata: Metadata = {
  title: "Settings",
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={<Skeleton className="m-4 min-h-48 flex-1 rounded-xl lg:m-6" />}
    >
      <Settings />
    </Suspense>
  )
}

async function Settings() {
  await requireOwner()
  return (
    <ComingSoon
      icon={<SettingsIcon />}
      title="Settings are coming soon"
      description="Workspace, widget and account settings will live here."
    />
  )
}
