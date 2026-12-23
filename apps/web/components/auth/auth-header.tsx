import { cn } from "@/lib/utils"

/** Title and one line of context at the top of every auth screen. */
export function AuthHeader({
  title,
  children,
  className,
  ...props
}: React.ComponentProps<"h1"> & { title: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h1
        className={cn(
          "font-display text-[clamp(26px,7vw,32px)] leading-[1.1] font-normal tracking-[-0.02em] text-balance outline-none",
          className,
        )}
        {...props}
      >
        {title}
      </h1>
      <p className="text-muted-foreground text-sm text-balance">{children}</p>
    </div>
  )
}
