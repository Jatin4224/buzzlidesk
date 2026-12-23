import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The circular brand mark: a white orb with the logo at 72% inside it. */
export function BrandOrb({ className }: { className?: string }) {
  return (
    <Button
      variant="paper"
      size="orb"
      className={cn("grid place-items-center", className)}
      nativeButton={false}
      render={<Link href="/" aria-label="BuzzliDesk home" />}
    >
      <Image
        src="/logo.svg"
        alt=""
        width={52}
        height={52}
        unoptimized
        className="size-[72%] object-contain"
      />
    </Button>
  )
}
