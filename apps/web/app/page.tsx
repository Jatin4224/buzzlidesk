import { APP_NAME } from "@buzzlidesk/shared"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-4xl font-semibold tracking-tight">Hello world</h1>
      <p className="text-muted-foreground">Welcome to {APP_NAME}.</p>
      <Button nativeButton={false} render={<Link href="/dashboard" />}>
        Go to dashboard
      </Button>
    </main>
  )
}
