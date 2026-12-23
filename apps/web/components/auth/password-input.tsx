"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** A password field with a button that shows or hides what was typed. */
export function PasswordInput(
  props: Omit<React.ComponentProps<typeof Input>, "type" | "variant">,
) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOffIcon : EyeIcon

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        variant="stage"
        className="pr-11"
        autoCapitalize="none"
        spellCheck={false}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label={visible ? "Hide password" : "Show password"}
        className="text-muted-foreground absolute top-1 right-1 active:not-aria-[haspopup]:translate-y-0 max-md:top-0 max-md:right-0 max-md:size-11"
        // Keeps focus and the caret in the field on pointer use.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setVisible((value) => !value)}
      >
        <Icon aria-hidden />
      </Button>
    </div>
  )
}
