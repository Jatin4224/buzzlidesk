import { APP_NAME } from "@buzzlidesk/shared"
import Link from "next/link"

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-4xl font-semibold tracking-tight">Hello world</h1>
      <p className="text-muted">Welcome to {APP_NAME}.</p>
      <Link
        href="/dashboard"
        className="bg-foreground text-background rounded-md px-4 py-2 text-sm font-medium"
      >
        Go to dashboard
      </Link>
    </main>
  )
}
