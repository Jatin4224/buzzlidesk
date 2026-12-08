"use client"

import { APP_NAME } from "@buzzlidesk/shared/constants"
import Image from "next/image"
import Link from "next/link"
import type * as React from "react"

import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function AppSidebar({
  footer,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  /** Session-dependent footer (the owner menu), streamed in by the layout. */
  footer?: React.ReactNode
}) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={APP_NAME}
              render={
                <Link
                  href="/dashboard"
                  onClick={() => {
                    if (isMobile) setOpenMobile(false)
                  }}
                />
              }
            >
              <span className="flex size-8 shrink-0 items-center justify-center">
                <Image
                  src="/logo.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-6 object-contain dark:invert"
                />
              </span>
              <span className="truncate text-base font-semibold">
                {APP_NAME}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter>{footer}</SidebarFooter>
    </Sidebar>
  )
}
