import type { Metadata } from "next"
import { Suspense } from "react"

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in"

export const metadata: Metadata = { title: "Reset your password" }

export default function ForgotPasswordPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <ForgotPasswordForm />
    </>
  )
}
