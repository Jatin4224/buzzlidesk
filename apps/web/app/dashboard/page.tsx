import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Dashboard",
}

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-4xl font-semibold tracking-tight">
        Hello from the dashboard
      </h1>
      <Link href="/" className="text-sm underline underline-offset-4">
        Back home
      </Link>
    </main>
  )
}
