"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/auth/form-alert"
import { PendingButton } from "@/components/auth/pending-button"
import { tapInput, tapLink } from "@/components/auth/tap-targets"
import { useCooldown } from "@/components/auth/use-cooldown"
import { Button } from "@/components/ui/button"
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

const schema = z
  .object({
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from the email."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Use 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })

type Values = z.infer<typeof schema>

/** Reads `?email=` and `?sent=1`: render inside a Suspense boundary. */
export function ResetPasswordForm({ className }: { className?: string }) {
  const params = useSearchParams()
  const email = params.get("email")?.trim() || null
  const justSent = params.get("sent") === "1"

  if (!email) {
    return (
      <div className={cn("flex flex-col gap-6", className)}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">Reset your password</h1>
            <p className="text-muted-foreground text-sm text-balance">
              Start by telling us which email to send the reset code to.
            </p>
          </div>
          <Field>
            <Button
              nativeButton={false}
              className="max-md:h-11"
              render={<Link href="/auth/forgot-password" />}
            >
              Get a reset code
            </Button>
          </Field>
        </FieldGroup>
      </div>
    )
  }

  return (
    <ResetStep
      key={email}
      email={email}
      justSent={justSent}
      className={className}
    />
  )
}

function ResetStep({
  email,
  justSent,
  className,
}: {
  email: string
  /** A code was just emailed (from forgot-password): start the cooldown. */
  justSent: boolean
  className?: string
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [resending, setResending] = useState(false)
  const cooldown = useCooldown(RESEND_SECONDS, justSent)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { otp: "", password: "", confirmPassword: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    setServerError(null)
    setNotice(null)
    const result = await runAuth(() =>
      authClient.emailOtp.resetPassword({
        email,
        otp: values.otp,
        password: values.password,
      }),
    )
    if (!result.ok) {
      if (isOtpError(result.error)) {
        form.setError(
          "otp",
          { message: result.error.message },
          { shouldFocus: true },
        )
        return
      }
      setServerError(result.error.message)
      return
    }
    router.replace("/auth/sign-in?reset=1")
  }

  async function resend() {
    setServerError(null)
    setNotice(null)
    setResending(true)
    const result = await runAuth(() =>
      authClient.emailOtp.requestPasswordReset({ email }),
    )
    setResending(false)
    if (!result.ok) {
      setServerError(result.error.message)
      return
    }
    form.resetField("otp")
    setNotice("We sent a new code.")
    cooldown.start()
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Choose a new password</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter the code we sent to{" "}
            <span className="text-foreground font-medium wrap-break-word">
              {email}
            </span>{" "}
            and your new password
          </p>
        </div>
        <FormAlert>{serverError}</FormAlert>
        <FormAlert tone="info">{notice}</FormAlert>
        <Field data-invalid={!!errors.otp || undefined}>
          <FieldLabel htmlFor="otp">Verification code</FieldLabel>
          <Controller
            control={form.control}
            name="otp"
            render={({ field }) => (
              <InputOTP
                id="otp"
                ref={field.ref}
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                autoFocus
                value={field.value}
                onChange={field.onChange}
                // Read-only, not disabled, so it keeps focus while submitting.
                readOnly={isSubmitting}
                aria-busy={isSubmitting || undefined}
                aria-invalid={!!errors.otp || undefined}
                aria-describedby={errors.otp ? "otp-error" : undefined}
              >
                <InputOTPGroup className="flex-1 *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:flex-1 *:data-[slot=input-otp-slot]:text-xl">
                  <InputOTPSlot
                    index={0}
                    aria-invalid={!!errors.otp || undefined}
                  />
                  <InputOTPSlot
                    index={1}
                    aria-invalid={!!errors.otp || undefined}
                  />
                  <InputOTPSlot
                    index={2}
                    aria-invalid={!!errors.otp || undefined}
                  />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup className="flex-1 *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:flex-1 *:data-[slot=input-otp-slot]:text-xl">
                  <InputOTPSlot
                    index={3}
                    aria-invalid={!!errors.otp || undefined}
                  />
                  <InputOTPSlot
                    index={4}
                    aria-invalid={!!errors.otp || undefined}
                  />
                  <InputOTPSlot
                    index={5}
                    aria-invalid={!!errors.otp || undefined}
                  />
                </InputOTPGroup>
              </InputOTP>
            )}
          />
          <FieldError id="otp-error" errors={[errors.otp]} />
        </Field>
        <Field data-invalid={!!errors.password || undefined}>
          <FieldLabel htmlFor="password">New password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            className={tapInput}
            aria-invalid={!!errors.password || undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...form.register("password")}
          />
          {errors.password ? (
            <FieldError id="password-error" errors={[errors.password]} />
          ) : (
            <FieldDescription>
              Must be at least 8 characters long.
            </FieldDescription>
          )}
        </Field>
        <Field data-invalid={!!errors.confirmPassword || undefined}>
          <FieldLabel htmlFor="confirm-password">
            Confirm new password
          </FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            className={tapInput}
            aria-invalid={!!errors.confirmPassword || undefined}
            aria-describedby={
              errors.confirmPassword ? "confirm-password-error" : undefined
            }
            {...form.register("confirmPassword")}
          />
          <FieldError
            id="confirm-password-error"
            errors={[errors.confirmPassword]}
          />
        </Field>
        <Field>
          <PendingButton type="submit" pending={isSubmitting}>
            Update password
          </PendingButton>
          <PendingButton
            variant="outline"
            type="button"
            pending={resending}
            disabled={cooldown.active || isSubmitting}
            onClick={resend}
          >
            {cooldown.active
              ? `Resend code in ${cooldown.remaining}s`
              : "Resend code"}
          </PendingButton>
          <FieldDescription className="text-center">
            <Link href="/auth/sign-in" className={tapLink}>
              Back to sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
