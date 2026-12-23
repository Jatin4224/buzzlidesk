"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense } from "react"

import {
  dashboardNavItems,
  isNavItemActive,
  type DashboardNavItem,
} from "@/components/dashboard/nav-items"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavMain() {
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {dashboardNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              {/* usePathname suspends while prerendering routes with unknown
                  params (e.g. a future /dashboard/inbox/[id]); keep the link
                  static and resolve only its active state. */}
              <Suspense fallback={<NavMainLink item={item} active={false} />}>
                <ActiveNavMainLink item={item} />
              </Suspense>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function ActiveNavMainLink({ item }: { item: DashboardNavItem }) {
  const pathname = usePathname()
  return <NavMainLink item={item} active={isNavItemActive(item, pathname)} />
}

function NavMainLink({
  item,
  active,
}: {
  item: DashboardNavItem
  active: boolean
}) {
  const { isMobile, setOpenMobile } = useSidebar()
  const Icon = item.icon

  return (
    <SidebarMenuButton
      tooltip={item.title}
      isActive={active}
      // 44px rows on phones, where the sidebar is a sheet (DESIGN.md §7).
      className="max-md:h-11"
      render={
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            if (isMobile) setOpenMobile(false)
          }}
        />
      }
    >
      <Icon />
      <span>{item.title}</span>
    </SidebarMenuButton>
  )
}
