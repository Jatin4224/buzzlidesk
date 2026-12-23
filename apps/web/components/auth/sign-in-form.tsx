"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/auth/form-alert"
import { GoogleButton } from "@/components/auth/google-button"
import { PendingButton } from "@/components/auth/pending-button"
import { tapInput, tapLink } from "@/components/auth/tap-targets"
import { useCooldown } from "@/components/auth/use-cooldown"
import { clearBrowserQueryCache } from "@/components/query-cache"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth/client"
import { isEmailNotVerified, runAuth } from "@/lib/auth/errors"
import { cn } from "@/lib/utils"

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z
    .string()
    .min(1, "Enter your password.")
    .min(8, "Password must be at least 8 characters."),
})

type Values = z.infer<typeof schema>

const RESEND_SECONDS = 60

export function SignInForm({
  notice,
  className,
}: {
  /** Slot for a banner driven by search params (rendered in its own Suspense). */
  notice?: React.ReactNode
  className?: string
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [magicPending, setMagicPending] = useState(false)
  const [magicSentTo, setMagicSentTo] = useState<string | null>(null)
  const [googlePending, setGooglePending] = useState(false)
  const sentHeadingRef = useRef<HTMLHeadingElement>(null)
  const cooldown = useCooldown(RESEND_SECONDS)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  })
  const { errors, isSubmitting } = form.formState
  const busy = isSubmitting || magicPending || googlePending

  // The form is swapped for "Check your email": move focus to its heading so
  // screen readers announce it and keyboard focus isn't lost.
  useEffect(() => {
    if (magicSentTo) sentHeadingRef.current?.focus()
  }, [magicSentTo])

  async function onSubmit(values: Values) {
    setServerError(null)
    const result = await runAuth(() =>
      authClient.signIn.email({
        email: values.email,
        password: values.password,
      }),
    )
    if (!result.ok) {
      if (isEmailNotVerified(result.error)) {
        // Neon sends a fresh verification code on sign-in for unverified users.
        router.push(
          `/auth/verify?email=${encodeURIComponent(values.email)}&sent=1`,
        )
        return
      }
      setServerError(result.error.message)
      return
    }
    // Drop anything a previously signed-in owner left in the query cache.
    clearBrowserQueryCache()
    router.replace("/dashboard")
    router.refresh()
  }

  async function sendMagicLink(email: string) {
    setServerError(null)
    setMagicPending(true)
    const origin = window.location.origin
    const result = await runAuth(() =>
      authClient.signIn.magicLink({
        email,
        callbackURL: `${origin}/dashboard`,
        newUserCallbackURL: `${origin}/onboarding`,
        errorCallbackURL: `${origin}/auth/sign-in?error=magic-link`,
      }),
    )
    setMagicPending(false)
    if (!result.ok) {
      setServerError(result.error.message)
      return false
    }
    cooldown.start()
    return true
  }

  async function handleMagicLink() {
    const valid = await form.trigger("email")
    if (!valid) {
      form.setFocus("email")
      return
    }
    const email = form.getValues("email")
    if (await sendMagicLink(email)) setMagicSentTo(email)
  }

  if (magicSentTo) {
    return (
      <div className={cn("flex flex-col gap-6", className)}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-1 text-center">
            <h1
              ref={sentHeadingRef}
              tabIndex={-1}
              className="text-2xl font-bold outline-none"
            >
              Check your email
            </h1>
            <p className="text-muted-foreground text-sm text-balance">
              We sent a sign-in link to{" "}
              <span className="text-foreground font-medium wrap-break-word">
                {magicSentTo}
              </span>
              . It expires in 15 minutes.
            </p>
          </div>
          <FormAlert>{serverError}</FormAlert>
          <Field>
            <PendingButton
              variant="outline"
              type="button"
              pending={magicPending}
              disabled={cooldown.active}
              onClick={() => sendMagicLink(magicSentTo)}
            >
              {cooldown.active
                ? `Resend link in ${cooldown.remaining}s`
                : "Resend link"}
            </PendingButton>
            <FieldDescription className="text-center">
              <Button
                variant="link"
                type="button"
                className="text-muted-foreground h-auto p-0 underline max-md:min-h-11"
                onClick={() => {
                  setMagicSentTo(null)
                  setServerError(null)
                }}
              >
                Use a different email
              </Button>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </div>
    )
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Sign in to your account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your email below to sign in to your account
          </p>
        </div>
        {notice}
        <FormAlert>{serverError}</FormAlert>
        <Field data-invalid={!!errors.email || undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="m@example.com"
            className={tapInput}
            aria-invalid={!!errors.email || undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.password || undefined}>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link
              href="/auth/forgot-password"
              className={cn(
                "ml-auto text-sm underline-offset-4 hover:underline",
                tapLink,
              )}
            >
              Forgot your password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            className={tapInput}
            aria-invalid={!!errors.password || undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...form.register("password")}
          />
          <FieldError id="password-error" errors={[errors.password]} />
        </Field>
        <Field>
          <PendingButton type="submit" pending={isSubmitting} disabled={busy}>
            Sign in
          </PendingButton>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <PendingButton
            variant="outline"
            type="button"
            pending={magicPending}
            disabled={busy}
            onClick={handleMagicLink}
          >
            Email me a sign-in link
          </PendingButton>
          <GoogleButton
            onError={setServerError}
            onPendingChange={setGooglePending}
            disabled={busy}
          />
          <FieldDescription className="text-center">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/sign-up"
              className={cn("underline underline-offset-4", tapLink)}
            >
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}

const LINK_EXPIRED =
  "That sign-in link has expired or was already used. Request a new one."

const GOOGLE_FAILED = "Google sign-in didn't complete. Try again."

const OTHER_BROWSER =
  "Open the sign-in link in the same browser you requested it from."

/**
 * Banner for `?reset=1`, `?error=` (our `google` / `magic-link` callbacks and
 * Better Auth codes such as `INVALID_TOKEN`), and Neon's
 * `?neon_auth_session_verifier=` bounce, which happens when a magic link is
 * opened in a browser without the challenge cookie. Reads search params:
 * wrap in Suspense.
 */
export function SignInNotice() {
  const params = useSearchParams()
  const error = params.get("error")
  if (params.get("reset") === "1") {
    return (
      <FormAlert tone="info">
        Password updated. Sign in with your new password.
      </FormAlert>
    )
  }
  if (error) {
    return (
      <FormAlert>{error === "google" ? GOOGLE_FAILED : LINK_EXPIRED}</FormAlert>
    )
  }
  if (params.has("neon_auth_session_verifier")) {
    return <FormAlert>{OTHER_BROWSER}</FormAlert>
  }
  return null
}
