import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * A Button that shows a spinner and disables itself while `pending`.
 * 44px tall on phones (DESIGN.md §7) without changing the shared sizes.
 */
export function PendingButton({
  pending,
  disabled,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { pending?: boolean }) {
  return (
    <Button
      disabled={pending || disabled}
      aria-busy={pending || undefined}
      className={cn("max-md:h-11", className)}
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
