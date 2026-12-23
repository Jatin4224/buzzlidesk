/**
 * Normalizes Neon Auth (Better Auth) client failures into one shape with a
 * plain-language message.
 *
 * Neon's fetch wrapper throws on non-2xx responses (an `AuthApiError` whose
 * `.code` is Supabase-style snake_case and whose `.error` is the raw Better
 * Auth body, e.g. `{ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 }`).
 * Better Auth itself returns `{ data, error }` instead of throwing, so
 * `runAuth` handles both.
 */

export type AuthFailure = {
  /** The most specific code we found: raw Better Auth code, else snake_case. */
  code: string
  message: string
  status: number
}

export type AuthResult<T> =
  { ok: true; data: T } | { ok: false; error: AuthFailure }

const MESSAGES: Record<string, string> = {
  // Raw Better Auth codes
  INVALID_EMAIL_OR_PASSWORD: "Wrong email or password.",
  INVALID_PASSWORD: "Wrong email or password.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
  EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
  INVALID_OTP: "That code isn't right. Check it and try again.",
  OTP_EXPIRED: "That code has expired. Request a new one.",
  TOO_MANY_ATTEMPTS: "Too many attempts. Request a new code.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "That password is too long.",
  INVALID_EMAIL: "Enter a valid email address.",
  // Supabase-style codes from Neon's normalization
  invalid_credentials: "Wrong email or password.",
  user_already_exists: "An account with this email already exists.",
  email_exists: "An account with this email already exists.",
  email_not_confirmed: "Verify your email before signing in.",
  weak_password: "Password must be at least 8 characters.",
  over_email_send_rate_limit:
    "Too many emails sent. Wait a moment and try again.",
  over_request_rate_limit: "Too many requests. Wait a moment and try again.",
  otp_expired: "That code has expired. Request a new one.",
  NETWORK: "Can't reach the server. Check your connection and try again.",
}

const FALLBACK = "Something went wrong. Please try again."

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined
}

function num(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined
}

/** Turns anything thrown or returned as `error` into an `AuthFailure`. */
export function toAuthFailure(raw: unknown): AuthFailure {
  // fetch() rejects with a TypeError when the network is down.
  if (raw instanceof TypeError) {
    return { code: "NETWORK", message: MESSAGES.NETWORK, status: 0 }
  }

  if (!isRecord(raw)) {
    return { code: "UNKNOWN", message: FALLBACK, status: 500 }
  }

  const body = isRecord(raw.error) ? raw.error : undefined
  const rawCode = str(body?.code)
  const topCode = str(raw.code)
  const status = num(body?.status) ?? num(raw.status) ?? 500

  let code =
    rawCode ??
    topCode ??
    (status === 429 ? "over_request_rate_limit" : "UNKNOWN")
  if (status === 429 && !(code in MESSAGES)) code = "over_request_rate_limit"

  const message =
    (rawCode && MESSAGES[rawCode]) ??
    (topCode && MESSAGES[topCode]) ??
    (status === 429 ? MESSAGES.over_request_rate_limit : undefined) ??
    FALLBACK

  return { code, message, status }
}

/** Plain-language message for any auth failure. */
export function authErrorMessage(raw: unknown): string {
  return toAuthFailure(raw).message
}

/** True when the failure is about the emailed code (wrong, expired, too many tries). */
export function isOtpError(error: AuthFailure): boolean {
  return [
    "INVALID_OTP",
    "OTP_EXPIRED",
    "TOO_MANY_ATTEMPTS",
    "otp_expired",
  ].includes(error.code)
}

/** True when the failure means the account exists but isn't verified yet. */
export function isEmailNotVerified(error: AuthFailure): boolean {
  return (
    error.code === "EMAIL_NOT_VERIFIED" || error.code === "email_not_confirmed"
  )
}

/**
 * Runs a Neon Auth client call and never throws: returns `{ ok, data }` or
 * `{ ok: false, error }` whether the client threw or returned `{ error }`.
 */
export async function runAuth<R extends { data: unknown; error: unknown }>(
  fn: () => Promise<R>,
): Promise<AuthResult<NonNullable<R["data"]>>> {
  try {
    const result = await fn()
    if (result.error) return { ok: false, error: toAuthFailure(result.error) }
    return { ok: true, data: result.data as NonNullable<R["data"]> }
  } catch (error) {
    return { ok: false, error: toAuthFailure(error) }
  }
}
