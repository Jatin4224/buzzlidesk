import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * A Button that shows a spinner and disables itself while `pending`.
 * Defaults to the auth form look: full-width, 44px, the primary button.
 */
export function PendingButton({
  pending,
  disabled,
  variant = "default",
  size = "form",
  children,
  ...props
}: React.ComponentProps<typeof Button> & { pending?: boolean }) {
  return (
    <Button
      disabled={pending || disabled}
      aria-busy={pending || undefined}
      variant={variant}
      size={size}
      {...props}
    >
      {pending && (
        <Loader2Icon
          aria-hidden
          className="animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </Button>
  )
}
