"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/auth/form-alert"
import { GoogleButton } from "@/components/auth/google-button"
import { PendingButton } from "@/components/auth/pending-button"
import { tapInput, tapLink } from "@/components/auth/tap-targets"
import { cn } from "@/lib/utils"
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
import { runAuth } from "@/lib/auth/errors"

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter your name.")
      .max(80, "Use 80 characters or fewer."),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Use 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })

type Values = z.infer<typeof schema>

export function SignUpForm({ className }: { className?: string }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [googlePending, setGooglePending] = useState(false)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    if (googlePending) return
    setServerError(null)
    const result = await runAuth(() =>
      authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      }),
    )
    if (!result.ok) {
      setServerError(result.error.message)
      return
    }
    // A verification code is emailed on sign-up: start the resend cooldown.
    router.push(`/auth/verify?email=${encodeURIComponent(values.email)}&sent=1`)
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Fill in the form below to create your account
          </p>
        </div>
        <FormAlert>{serverError}</FormAlert>
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="name">Full Name</FieldLabel>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="John Doe"
            className={cn("bg-background", tapInput)}
            aria-invalid={!!errors.name || undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...form.register("name")}
          />
          <FieldError id="name-error" errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.email || undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="m@example.com"
            className={cn("bg-background", tapInput)}
            aria-invalid={!!errors.email || undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
          {errors.email ? (
            <FieldError id="email-error" errors={[errors.email]} />
          ) : (
            <FieldDescription>
              We&apos;ll send a 6-digit code to verify it.
            </FieldDescription>
          )}
        </Field>
        <Field data-invalid={!!errors.password || undefined}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            className={cn("bg-background", tapInput)}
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
          <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            className={cn("bg-background", tapInput)}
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
          <PendingButton
            type="submit"
            pending={isSubmitting}
            disabled={googlePending}
          >
            Create Account
          </PendingButton>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <GoogleButton
            onError={setServerError}
            onPendingChange={setGooglePending}
            disabled={isSubmitting}
          />
          <FieldDescription className="px-6 text-center">
            Already have an account?{" "}
            <Link href="/auth/sign-in" className={tapLink}>
              Sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
