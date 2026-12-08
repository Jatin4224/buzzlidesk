import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthFormSkeleton } from "@/components/auth/auth-form-skeleton"
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in"
import { VerifyForm } from "@/components/auth/verify-form"

export const metadata: Metadata = { title: "Verify your email" }

export default function VerifyPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <Suspense fallback={<AuthFormSkeleton fields={1} />}>
        <VerifyForm />
      </Suspense>
    </>
  )
}
