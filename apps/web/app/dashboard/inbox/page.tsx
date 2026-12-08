import { InboxIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { ComingSoon } from "@/components/dashboard/coming-soon"
import { Skeleton } from "@/components/ui/skeleton"
import { requireOwner } from "@/lib/auth/gate"

export const metadata: Metadata = {
  title: "Inbox",
}

export default function InboxPage() {
  return (
    <Suspense
      fallback={<Skeleton className="m-4 min-h-48 flex-1 rounded-xl lg:m-6" />}
    >
      <Inbox />
    </Suspense>
  )
}

async function Inbox() {
  await requireOwner()
  return (
    <ComingSoon
      icon={<InboxIcon />}
      title="Your inbox is coming soon"
      description="Conversations with your website's visitors will show up here, including the ones the AI agent hands off to you."
    />
  )
}
