import type * as React from "react"
import { Suspense } from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { NavUserSkeleton } from "@/components/dashboard/nav-user-skeleton"
import { OwnerNav } from "@/components/dashboard/owner-nav"
import { QueryProvider } from "@/components/query-provider"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

/**
 * The dashboard frame. It persists across client navigation, so it is not the
 * security boundary: every page runs its own `requireOwner()` check.
 */
export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <QueryProvider>
      <SidebarProvider
        // Native controls (scrollbars, inputs) follow the OS light/dark theme.
        className="scheme-light-dark"
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 64)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar
          variant="inset"
          footer={
            <Suspense fallback={<NavUserSkeleton />}>
              <OwnerNav />
            </Suspense>
          }
        />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </QueryProvider>
  )
}
