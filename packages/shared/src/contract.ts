import { oc } from "@orpc/contract"
import * as z from "zod"

/**
 * The API contract: the single source of truth for every procedure.
 * apps/web implements it with `implement(contract)`. See docs/TECH-STACK.md section 4.
 */
export const contract = {
  health: oc.output(z.object({ ok: z.literal(true) })),
}

export type Contract = typeof contract
