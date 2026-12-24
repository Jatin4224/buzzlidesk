import { cn } from "@/lib/utils"

/** Form-level message (server error or notice) above or below the fields. */
export function FormAlert({
  tone = "error",
  className,
  ...props
}: React.ComponentProps<"div"> & { tone?: "error" | "info" }) {
  if (!props.children) return null
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-2.5 text-sm",
        tone === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-border bg-muted text-foreground",
        className,
      )}
      {...props}
    />
  )
}
