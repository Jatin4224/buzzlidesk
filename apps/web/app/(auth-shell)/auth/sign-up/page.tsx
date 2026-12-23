import type { Metadata } from "next"
import { Suspense } from "react"

import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in"
import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = { title: "Create your account" }

export default function SignUpPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <SignUpForm />
    </>
  )
}
