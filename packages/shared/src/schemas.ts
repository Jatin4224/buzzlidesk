import * as z from "zod"

/** The business name, validated identically by the onboarding form and the API. */
export const workspaceNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your business name.")
  .max(80, "Keep it under 80 characters.")
