"use client"

import { isDefinedError } from "@orpc/client"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { orpc } from "@/lib/orpc/query"

/** Where a defined `me.get` error should send the owner, if anywhere. */
const REDIRECTS: Partial<Record<string, string>> = {
  UNAUTHORIZED: "/auth/sign-in",
  EMAIL_NOT_VERIFIED: "/auth/verify",
  NO_WORKSPACE: "/onboarding",
}

/**
 * `me.get`, hydrated by the server. If it fails on the client (session gone,
 * workspace missing), redirects where the page gate would have; any other
 * failure is left to the caller as `error`.
 */
export function useMeQuery() {
  const router = useRouter()
  const query = useQuery(orpc.me.get.queryOptions())
  const redirectTo =
    query.error && isDefinedError(query.error)
      ? REDIRECTS[query.error.code]
      : undefined

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo)
  }, [redirectTo, router])

  return { query, redirecting: !!redirectTo }
}
