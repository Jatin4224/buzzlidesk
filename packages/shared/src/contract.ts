import "@orpc/openapi/extensions/route"
import {
  oc,
  type AnySchema,
  type ErrorMap,
  type InferSchemaInput,
  type ProcedureContract,
} from "@orpc/contract"
import * as z from "zod"
import { workspaceNameSchema } from "./schemas"

/**
 * The API contract: the single source of truth for every procedure.
 * apps/web implements it with `implement(contract)`. See docs/TECH-STACK.md section 4.
 *
 * Tenant isolation: no input here ever carries a workspace id. The server
 * takes it from the procedure context (session or visitor token) only.
 */

/**
 * HTTP statuses for the contract's own error codes. Spread over
 * `COMMON_ERROR_STATUSES` (which already maps UNAUTHORIZED to 401) in every
 * handler's `errorStatuses`.
 */
export const ERROR_STATUSES = {
  EMAIL_NOT_VERIFIED: 403,
  NO_WORKSPACE: 409,
} as const

const workspaceSchema = z.object({ id: z.string(), name: z.string() })

const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
})

/** Errors any signed-in-user procedure can throw. */
export const USER_ERRORS = {
  UNAUTHORIZED: { message: "Sign in to continue." },
  EMAIL_NOT_VERIFIED: { message: "Verify your email to continue." },
}

/** Errors any owner (workspace-scoped) procedure can throw. */
export const OWNER_ERRORS = {
  ...USER_ERRORS,
  NO_WORKSPACE: { message: "Create your workspace first." },
}

/** A signed-in owner with a verified email (no workspace required). */
const user = oc.errors(USER_ERRORS)

/** A signed-in, verified owner who has a workspace. */
const owner = oc.errors(OWNER_ERRORS)

export const contract = {
  health: oc
    .route({ method: "GET", path: "/health" })
    .output(z.object({ ok: z.literal(true) })),

  me: {
    get: owner
      .route({ method: "GET", path: "/me" })
      .output(z.object({ user: userSchema, workspace: workspaceSchema })),
  },

  onboarding: {
    status: user
      .route({ method: "GET", path: "/onboarding/status" })
      .output(
        z.object({ user: userSchema, workspace: workspaceSchema.nullable() }),
      ),

    createWorkspace: user
      .route({ method: "POST", path: "/onboarding/workspace" })
      .input(z.object({ name: workspaceNameSchema }))
      .output(z.object({ workspace: workspaceSchema, created: z.boolean() })),
  },
}

export type Contract = typeof contract

/*
 * Compile-time tenant-isolation guard: `tsc` fails if any procedure's input
 * has a `workspaceId` key (checked six levels deep). The error names the
 * offending procedure(s).
 * The workspace always comes from the procedure context, never the client.
 */
type HasWorkspaceId<T, Depth extends unknown[] = []> = Depth["length"] extends 6
  ? false
  : T extends readonly (infer Item)[]
    ? HasWorkspaceId<Item, [...Depth, unknown]>
    : T extends object
      ? "workspaceId" extends keyof T
        ? true
        : true extends {
              [K in keyof T]-?: HasWorkspaceId<T[K], [...Depth, unknown]>
            }[keyof T]
          ? true
          : false
      : false

type ProceduresWithWorkspaceId<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends ProcedureContract<
    infer Input,
    AnySchema,
    ErrorMap
  >
    ? true extends HasWorkspaceId<InferSchemaInput<Input>>
      ? `${Prefix}${K}`
      : never
    : ProceduresWithWorkspaceId<T[K], `${Prefix}${K}.`>
}[keyof T & string]

type AssertTrue<T extends true> = T

type NoWorkspaceIdInputs<Offenders extends string> = [Offenders] extends [never]
  ? true
  : { error: "Procedure inputs must not carry workspaceId"; in: Offenders }

type _TenantIsolationCheck = AssertTrue<
  NoWorkspaceIdInputs<ProceduresWithWorkspaceId<Contract>>
>
