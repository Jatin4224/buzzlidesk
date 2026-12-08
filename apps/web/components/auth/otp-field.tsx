"use client"

import { REGEXP_ONLY_DIGITS } from "input-otp"

import { FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

// 44px slots on phones: 6 × 44 + separator + gaps ≈ 296px, inside a 327px column.
const SLOT_CLASS = "size-10 text-base max-md:size-11"

/**
 * Six-digit code input (3 + 3 slots), digits only. While `busy` it turns
 * read-only instead of disabled, so it keeps focus during a submit.
 */
export function OtpField({
  id,
  ref,
  value,
  onChange,
  onComplete,
  invalid,
  busy,
}: {
  id: string
  ref?: React.Ref<HTMLInputElement>
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  invalid?: boolean
  busy?: boolean
}) {
  return (
    <>
      <FieldLabel htmlFor={id}>Verification code</FieldLabel>
      <InputOTP
        id={id}
        ref={ref}
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        readOnly={busy}
        aria-busy={busy || undefined}
        aria-invalid={invalid || undefined}
        containerClassName="justify-center gap-2 has-[input[readonly]]:opacity-60"
      >
        <InputOTPGroup>
          {[0, 1, 2].map((i) => (
            <InputOTPSlot
              key={i}
              index={i}
              aria-invalid={invalid || undefined}
              className={SLOT_CLASS}
            />
          ))}
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          {[3, 4, 5].map((i) => (
            <InputOTPSlot
              key={i}
              index={i}
              aria-invalid={invalid || undefined}
              className={SLOT_CLASS}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </>
  )
}
