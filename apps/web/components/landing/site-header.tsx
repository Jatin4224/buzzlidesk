"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import { BrandOrb } from "./brand-orb"
import { ACTIVE_HREF, NAV_LINKS } from "./nav-links"

/** Three 3px dots under the active link. */
const activeDots =
  "after:absolute after:left-1/2 after:size-[3px] after:-translate-x-1/2 after:rounded-full after:bg-ink after:shadow-[-5px_0_0_var(--color-ink),5px_0_0_var(--color-ink)] after:content-['']"

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  // The mobile menu only exists below 720px: close it if the window grows past that.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 721px)")
    const close = () => query.matches && setOpen(false)
    query.addEventListener("change", close)
    return () => query.removeEventListener("change", close)
  }, [])

  return (
    <header className="animate-slide-down relative z-[60] flex w-full max-w-[720px] shrink-0 items-center justify-between gap-[clamp(18px,2.8vw,28px)] motion-reduce:animate-none min-[721px]:justify-center">
      <BrandOrb className="max-[720px]:size-12" />

      <nav
        aria-label="Main"
        className="bg-paper shadow-nav hidden h-[clamp(44px,5.2vw,48px)] max-w-[430px] items-center justify-between rounded-full px-2 py-1 min-[721px]:flex"
      >
        {NAV_LINKS.map((link) => {
          const active = link.href === ACTIVE_HREF
          return (
            <Link
              key={link.label}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "text-nav-ink relative px-2.5 py-2 text-[clamp(13px,1.4vw,15px)] font-medium tracking-[-0.01em] opacity-50 transition-opacity hover:opacity-75 focus-visible:opacity-100 focus-visible:outline-none",
                active &&
                  cn(
                    "opacity-100 hover:opacity-100",
                    activeDots,
                    "after:bottom-[5px]",
                  ),
              )}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <Button
        variant="pill"
        size="nav"
        className="hidden min-[721px]:inline-flex"
        nativeButton={false}
        render={<Link href="/auth/sign-in" />}
      >
        Sign in
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant={open ? "paper" : "pill"}
              size="orb-lg"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative motion-safe:hover:scale-100 min-[721px]:hidden"
            />
          }
        >
          {[-6.5, 0, 6.5].map((offset, i) => (
            <span
              key={offset}
              aria-hidden
              style={{ ["--y" as string]: `${offset}px` }}
              className={cn(
                "bg-paper absolute top-1/2 left-1/2 h-[1.5px] w-[18px] -translate-x-1/2 translate-y-[calc(-50%+var(--y))] rounded-full transition-all duration-300 motion-reduce:transition-none",
                open && "bg-ink",
                open && i === 0 && "translate-y-[-50%] rotate-45",
                open && i === 1 && "opacity-0",
                open && i === 2 && "translate-y-[-50%] -rotate-45",
              )}
            />
          ))}
        </SheetTrigger>

        <SheetContent
          side="top"
          showCloseButton={false}
          overlayClassName="bg-black/62 duration-[280ms] supports-backdrop-filter:backdrop-blur-[6px]"
          className="bg-paper text-ink shadow-sheet gap-1 border-0 px-[18px] pt-[22px] pb-5 data-[side=top]:inset-x-4 data-[side=top]:top-[calc(clamp(16px,2.4vh,28px)+64px)] data-[side=top]:mx-auto data-[side=top]:max-w-[420px] data-[side=top]:rounded-[28px] data-[side=top]:border-0"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          {NAV_LINKS.map((link, i) => {
            const active = link.href === ACTIVE_HREF
            return (
              <SheetClose
                key={link.label}
                nativeButton={false}
                render={<Link href={link.href} />}
                aria-current={active ? "page" : undefined}
                style={{ ["--d" as string]: `${0.06 + i * 0.05}s` }}
                className={cn(
                  "animate-link-in text-nav-ink relative rounded-2xl px-4 py-3.5 text-center text-base font-medium tracking-[-0.01em] opacity-60 transition-opacity hover:opacity-90 motion-reduce:animate-none",
                  active && cn("opacity-100", activeDots, "after:bottom-2"),
                )}
              >
                {link.label}
              </SheetClose>
            )
          })}
          <Button
            variant="pill"
            size="nav"
            className="animate-link-in mt-2 w-full motion-reduce:animate-none"
            style={{ ["--d" as string]: "0.3s" }}
            nativeButton={false}
            render={
              <Link href="/auth/sign-in" onClick={() => setOpen(false)} />
            }
          >
            Sign in
          </Button>
        </SheetContent>
      </Sheet>
    </header>
  )
}
