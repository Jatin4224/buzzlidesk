import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthFormSkeleton } from "@/components/auth/auth-form-skeleton"
import { OnboardingForm } from "@/components/auth/onboarding-form"
import { QueryProvider } from "@/components/query-provider"
import { requireVerifiedWithoutWorkspace } from "@/lib/auth/gate"

export const metadata: Metadata = { title: "Name your workspace" }

async function OnboardingGate() {
  const user = await requireVerifiedWithoutWorkspace()
  return (
    <QueryProvider>
      <OnboardingForm email={user.email} />
    </QueryProvider>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton fields={1} />}>
      <OnboardingGate />
    </Suspense>
  )
}
