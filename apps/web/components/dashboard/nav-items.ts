import { InboxIcon, LayoutDashboardIcon, SettingsIcon } from "lucide-react"

export type DashboardNavItem = {
  title: string
  href: string
  icon: React.ComponentType
  /** Active only on an exact match (Overview); otherwise on the path prefix. */
  exact?: boolean
}

export const dashboardNavItems: DashboardNavItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
    exact: true,
  },
  { title: "Inbox", href: "/dashboard/inbox", icon: InboxIcon },
  { title: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
]

export function isNavItemActive(item: DashboardNavItem, pathname: string) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function activeNavItem(pathname: string) {
  return dashboardNavItems.find((item) => isNavItemActive(item, pathname))
}
