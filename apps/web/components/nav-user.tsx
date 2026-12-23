"use client"

import { useQueryClient } from "@tanstack/react-query"
import { EllipsisVerticalIcon, LogOutIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { NavUserSkeleton } from "@/components/dashboard/nav-user-skeleton"
import { useMeQuery } from "@/components/dashboard/use-me-query"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

function initials(name: string, email: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : (parts[0] ?? email).slice(0, 2)
  return letters.toUpperCase()
}

/** Owner menu in the sidebar footer. Reads `me.get`, hydrated by the server. */
export function NavUser() {
  const { isMobile } = useSidebar()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const queryClient = useQueryClient()
  const { query, redirecting } = useMeQuery()
  const { data } = query

  if (!data) {
    if (query.isError && !redirecting) {
      return (
        <p className="text-muted-foreground px-2 py-3 text-xs group-data-[collapsible=icon]:hidden">
          Couldn&apos;t load your account.
        </p>
      )
    }
    return <NavUserSkeleton />
  }

  const { name, email } = data.user
  // Magic-link and some OAuth owners have no name: show the email once.
  const hasName = name.trim().length > 0
  const displayName = hasName ? name.trim() : email
  const fallback = initials(name, email)

  async function signOut() {
    setSigningOut(true)
    try {
      // Loaded on demand: the auth client (Better Auth + zod) is the largest
      // chunk the dashboard would otherwise ship, and only sign-out needs it.
      const { authClient } = await import("@/lib/auth/client")
      await authClient.signOut()
    } catch {
      // The session may already be gone; leave the dashboard regardless.
    }
    // The browser query cache outlives the session: wipe it so the next
    // owner to sign in on this tab never sees this one's data.
    queryClient.clear()
    router.replace("/auth/sign-in")
    router.refresh()
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <Avatar className="size-8 rounded-lg">
              <AvatarFallback className="text-foreground rounded-lg">
                {fallback}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{displayName}</span>
              {hasName && (
                <span className="truncate text-xs opacity-80">{email}</span>
              )}
            </div>
            <EllipsisVerticalIcon className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            // Grows to show the whole email; very long ones wrap.
            className="w-auto max-w-[min(20rem,var(--available-width))] min-w-56"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-popover-foreground p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="size-8 rounded-lg">
                    <AvatarFallback className="text-foreground rounded-lg">
                      {fallback}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                    <span className="font-medium wrap-anywhere">
                      {displayName}
                    </span>
                    {hasName && (
                      <span className="text-xs wrap-anywhere opacity-80">
                        {email}
                      </span>
                    )}
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={signingOut} onClick={signOut}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
