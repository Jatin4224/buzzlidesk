"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/auth/form-alert"
import { PendingButton } from "@/components/auth/pending-button"
import { tapInput, tapLink } from "@/components/auth/tap-targets"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth/client"
import { runAuth } from "@/lib/auth/errors"
import { cn } from "@/lib/utils"

const schema = z.object({
  email: z.email("Enter a valid email address."),
})

type Values = z.infer<typeof schema>

export function ForgotPasswordForm({ className }: { className?: string }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit({ email }: Values) {
    setServerError(null)
    const result = await runAuth(() =>
      authClient.emailOtp.requestPasswordReset({ email }),
    )
    if (!result.ok) {
      setServerError(result.error.message)
      return
    }
    router.push(
      `/auth/reset-password?email=${encodeURIComponent(email)}&sent=1`,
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
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your email and we&apos;ll send you a code to reset it
          </p>
        </div>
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
        <Field>
          <PendingButton type="submit" pending={isSubmitting}>
            Send reset code
          </PendingButton>
          <FieldDescription className="text-center">
            Remembered it?{" "}
            <Link href="/auth/sign-in" className={tapLink}>
              Back to sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
