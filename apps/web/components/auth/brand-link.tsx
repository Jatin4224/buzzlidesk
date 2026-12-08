import { APP_NAME } from "@buzzlidesk/shared/constants"
import Image from "next/image"
import Link from "next/link"

/** Top-left brand mark of the auth shell, linking home. */
export function BrandLink() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-medium max-md:min-h-11"
    >
      <Image
        src="/logo.svg"
        alt=""
        width={24}
        height={24}
        unoptimized
        className="size-6 object-contain dark:invert"
      />
      {APP_NAME}
    </Link>
  )
}
