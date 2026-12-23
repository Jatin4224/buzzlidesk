"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { AuthHeader } from "@/components/auth/auth-header"
import { FormAlert } from "@/components/auth/form-alert"
import { PendingButton } from "@/components/auth/pending-button"
import { useCooldown } from "@/components/auth/use-cooldown"
import { clearBrowserQueryCache } from "@/components/query-cache"
import { buttonVariants } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { authClient } from "@/lib/auth/client"
import { isOtpError, runAuth } from "@/lib/auth/errors"
import { cn } from "@/lib/utils"

const RESEND_SECONDS = 60

/** Reads `?email=` and `?sent=1`: render inside a Suspense boundary. */
export function VerifyForm({ className }: { className?: string }) {
  const params = useSearchParams()
  const initialEmail = params.get("email")?.trim() || null
  const [target, setTarget] = useState<{ email: string; justSent: boolean }>(
    () =>
      initialEmail
        ? { email: initialEmail, justSent: params.get("sent") === "1" }
        : { email: "", justSent: false },
  )

  if (!target.email) {
    return (
      <AskForEmail
        className={className}
        onSent={(email) => setTarget({ email, justSent: true })}
      />
    )
  }
  return (
    <CodeStep
      key={target.email}
      email={target.email}
      // Start the resend cooldown only when a code was actually just sent
      // (sign-up, unverified sign-in, or AskForEmail), not on a gate redirect.
      justSent={target.justSent}
      className={className}
    />
  )
}

function CodeStep({
  email,
  justSent,
  className,
}: {
  email: string
  justSent: boolean
  className?: string
}) {
  const router = useRouter()
  const otpRef = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState("")
  const [codeError, setCodeError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [resending, setResending] = useState(false)
  const cooldown = useCooldown(RESEND_SECONDS, justSent)

  async function verify(otp: string) {
    if (pending) return
    if (otp.length !== 6) {
      setCodeError("Enter the 6-digit code from the email.")
      otpRef.current?.focus()
      return
    }
    setCodeError(null)
    setServerError(null)
    setNotice(null)
    setPending(true)
    const result = await runAuth(() =>
      authClient.emailOtp.verifyEmail({ email, otp }),
    )
    if (!result.ok) {
      setPending(false)
      if (isOtpError(result.error)) {
        setCodeError(result.error.message)
        setCode("")
        otpRef.current?.focus()
      } else {
        // Network, rate limit and the like: keep the code so they can retry.
        setServerError(result.error.message)
      }
      return
    }
    // Verifying signs the user in: drop anything a previous owner left cached.
    clearBrowserQueryCache()
    router.replace("/onboarding")
    router.refresh()
  }

  async function resend() {
    setCodeError(null)
    setServerError(null)
    setNotice(null)
    setResending(true)
    const result = await runAuth(() =>
      authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      }),
    )
    setResending(false)
    if (!result.ok) {
      setServerError(result.error.message)
      return
    }
    setCode("")
    setNotice("We sent a new code.")
    cooldown.start()
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={(e) => {
        e.preventDefault()
        void verify(code)
      }}
      noValidate
    >
      <FieldGroup>
        <AuthHeader title="Check your email">
          Enter the 6-digit code we sent to{" "}
          <span className="text-foreground font-medium wrap-break-word">
            {email}
          </span>
        </AuthHeader>
        <FormAlert>{serverError}</FormAlert>
        <FormAlert tone="info">{notice}</FormAlert>
        <Field data-invalid={!!codeError || undefined}>
          <FieldLabel htmlFor="code">Verification code</FieldLabel>
          <InputOTP
            id="code"
            ref={otpRef}
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            autoFocus
            value={code}
            onChange={(v) => {
              setCode(v)
              if (codeError) setCodeError(null)
            }}
            onComplete={verify}
            // Read-only, not disabled, so it keeps focus while submitting.
            readOnly={pending}
            aria-busy={pending || undefined}
            aria-invalid={!!codeError || undefined}
            aria-describedby={codeError ? "code-error" : undefined}
          >
            <InputOTPGroup variant="stage">
              <InputOTPSlot index={0} aria-invalid={!!codeError || undefined} />
              <InputOTPSlot index={1} aria-invalid={!!codeError || undefined} />
              <InputOTPSlot index={2} aria-invalid={!!codeError || undefined} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup variant="stage">
              <InputOTPSlot index={3} aria-invalid={!!codeError || undefined} />
              <InputOTPSlot index={4} aria-invalid={!!codeError || undefined} />
              <InputOTPSlot index={5} aria-invalid={!!codeError || undefined} />
            </InputOTPGroup>
          </InputOTP>
          <FieldError id="code-error">{codeError}</FieldError>
        </Field>
        <Field>
          <PendingButton type="submit" pending={pending}>
            Verify
          </PendingButton>
          <PendingButton
            variant="outline"
            type="button"
            pending={resending}
            disabled={cooldown.active || pending}
            onClick={resend}
          >
            {cooldown.active
              ? `Resend code in ${cooldown.remaining}s`
              : "Resend code"}
          </PendingButton>
          <FieldDescription className="text-center">
            Wrong email?{" "}
            <Link
              href="/auth/sign-up"
              className={buttonVariants({ variant: "text", size: "inline" })}
            >
              Sign up again
            </Link>
            <br />
            Already have an account?{" "}
            <Link
              href="/auth/sign-in"
              className={buttonVariants({ variant: "text", size: "inline" })}
            >
              Sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}

const emailSchema = z.object({
  email: z.email("Enter a valid email address."),
})

function AskForEmail({
  className,
  onSent,
}: {
  className?: string
  onSent: (email: string) => void
}) {
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit({ email }: z.infer<typeof emailSchema>) {
    setServerError(null)
    const result = await runAuth(() =>
      authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      }),
    )
    if (!result.ok) {
      setServerError(result.error.message)
      return
    }
    onSent(email)
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <AuthHeader title="Verify your email">
          Enter the email you signed up with and we&apos;ll send you a code
        </AuthHeader>
        <FormAlert>{serverError}</FormAlert>
        <Field data-invalid={!!errors.email || undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="m@example.com"
            variant="stage"
            aria-invalid={!!errors.email || undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>
        <Field>
          <PendingButton type="submit" pending={isSubmitting}>
            Send code
          </PendingButton>
          <FieldDescription className="text-center">
            <Link
              href="/auth/sign-in"
              className={buttonVariants({ variant: "text", size: "inline" })}
            >
              Back to sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
