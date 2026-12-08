import type { Metadata } from "next"
import { Suspense } from "react"

import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in"
import { SignInForm, SignInNotice } from "@/components/auth/sign-in-form"

export const metadata: Metadata = { title: "Sign in" }

export default function SignInPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <SignInForm
        notice={
          <Suspense fallback={null}>
            <SignInNotice />
          </Suspense>
        }
      />
    </>
  )
}
