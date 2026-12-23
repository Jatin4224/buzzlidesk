import { APP_NAME } from "@buzzlidesk/shared/constants"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"

/** Top-left brand mark of the auth shell, linking home. */
export function BrandLink() {
  return (
    <Button
      variant="outline"
      size="nav"
      className="gap-2"
      nativeButton={false}
      render={<Link href="/" />}
    >
      <Image
        src="/logo.svg"
        alt=""
        width={22}
        height={22}
        unoptimized
        loading="eager"
        className="size-[22px] object-contain invert"
      />
      {APP_NAME}
    </Button>
  )
}
