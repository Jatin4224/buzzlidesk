"use client"

import { createAuthClient } from "@neon/auth/next"

/**
 * Browser auth client. It talks to the same-origin `/api/auth` proxy, so no
 * keys or Neon URLs reach the bundle. Import it from client components only.
 */
export const authClient = createAuthClient()
