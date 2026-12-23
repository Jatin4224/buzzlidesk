"use client"

import { workspaceNameSchema } from "@buzzlidesk/shared/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { isDefinedError } from "@orpc/client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/auth/form-alert"
import { PendingButton } from "@/components/auth/pending-button"
import { tapInput } from "@/components/auth/tap-targets"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { orpc } from "@/lib/orpc/query"
import { cn } from "@/lib/utils"

const schema = z.object({ name: workspaceNameSchema })

type Values = z.input<typeof schema>

export function OnboardingForm({
  email,
  className,
}: {
  email?: string
  className?: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  })
  const { errors } = form.formState

  const createWorkspace = useMutation(
    orpc.onboarding.createWorkspace.mutationOptions({
      onSuccess: () => {
        // Drop queries a previously signed-in owner may have left cached
        // (queries only: this mutation's state keeps the button busy).
        queryClient.removeQueries()
        router.replace("/dashboard")
        router.refresh()
      },
      onError: (error) => {
        if (!isDefinedError(error)) return
        if (error.code === "UNAUTHORIZED") router.replace("/auth/sign-in")
        else if (error.code === "EMAIL_NOT_VERIFIED")
          router.replace(
            email
              ? `/auth/verify?email=${encodeURIComponent(email)}`
              : "/auth/verify",
          )
      },
    }),
  )

  // Success navigates away, so keep the button busy until it does.
  const pending = createWorkspace.isPending || createWorkspace.isSuccess
  const serverError =
    createWorkspace.error && !isDefinedError(createWorkspace.error)
      ? "We couldn't create your workspace. Please try again."
      : null

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={form.handleSubmit((values) => {
        if (pending) return
        createWorkspace.mutate({ name: schema.parse(values).name })
      })}
      noValidate
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">
            What&apos;s your business called?
          </h1>
          <p className="text-muted-foreground text-sm text-balance">
            This names your workspace. You can change it later in settings.
          </p>
        </div>
        <FormAlert>{serverError}</FormAlert>
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="name">Business name</FieldLabel>
          <Input
            id="name"
            type="text"
            autoComplete="organization"
            placeholder="Acme Inc."
            autoFocus
            maxLength={80}
            aria-invalid={!!errors.name || undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            readOnly={pending}
            aria-busy={pending || undefined}
            className={tapInput}
            {...form.register("name")}
          />
          {errors.name ? (
            <FieldError id="name-error" errors={[errors.name]} />
          ) : (
            <FieldDescription>
              Your agent will introduce itself as this.
            </FieldDescription>
          )}
        </Field>
        <Field>
          <PendingButton type="submit" pending={pending}>
            Continue
          </PendingButton>
        </Field>
      </FieldGroup>
    </form>
  )
}
