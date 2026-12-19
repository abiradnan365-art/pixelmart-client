"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"

import { authClient } from "@/lib/auth-client"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  dashboardConfig,
  getDashboardRoleFromPath,
  isDashboardNavActive,
  resolveDashboardRole,
} from "./dashboard-config"

function DashboardShellSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-[calc(100svh-4rem)] bg-[#f6f7fc]"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="flex min-h-[calc(100svh-4rem)]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#ece8fa] bg-[#fcfbff] p-4 md:flex">
          <div className="mt-3 space-y-2">
            <Skeleton className="h-3 w-20 bg-[#edf0f7]" />
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-10 w-full rounded-xl bg-[#f0eef8]"
              />
            ))}
          </div>
          <Skeleton className="mt-auto h-16 w-full rounded-xl bg-[#f0eef8]" />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6 lg:p-8">
          <Skeleton className="size-9 rounded-xl bg-[#edf0f7]" />
          <div className="mt-6">
            <Skeleton className="h-4 w-24 bg-[#edf0f7]" />
            <Skeleton className="mt-3 h-9 w-64 max-w-full bg-[#edf0f7]" />
            <Skeleton className="mt-3 h-4 w-80 max-w-full bg-[#edf0f7]" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-36 rounded-xl bg-white ring-1 ring-[#e8ebf5]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const requestedRole = getDashboardRoleFromPath(pathname)
  const role = resolveDashboardRole(session?.user?.role)
  const roleConfig = dashboardConfig[role]
  const hasAccess = !requestedRole || requestedRole === role

  useEffect(() => {
    if (isPending) return

    if (!session) {
      router.replace("/login")
      return
    }

    if (requestedRole && requestedRole !== role) {
      router.replace(`/dashboard/${role}`)
    }
  }, [isPending, role, requestedRole, router, session])

  if (isPending || !session || !hasAccess) {
    return <DashboardShellSkeleton />
  }

  return (
    <TooltipProvider delay={120}>
      <SidebarProvider className="min-h-[calc(100svh-4rem)] bg-[#f6f7fc]">
        <Sidebar
          collapsible="icon"
          className="top-16 h-[calc(100svh-4rem)] border-[#ece8fa] [&_[data-slot=sidebar-inner]]:bg-[#fcfbff]"
        >
          <div className="flex h-full min-h-0 w-full flex-col bg-[#fcfbff] text-[#1c2638]">
            <SidebarContent className="px-1.5 pt-3">
              <SidebarGroup className="p-1.5">
                <SidebarGroupLabel className="h-9 px-2.5 text-[10px] font-bold tracking-[0.16em] text-[#98a0b1] uppercase">
                  {roleConfig.label} workspace
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1">
                    {roleConfig.nav.map((item) => {
                      const active = isDashboardNavActive(pathname, item)
                      const Icon = item.icon

                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            isActive={active}
                            tooltip={item.title}
                            render={
                              <Link
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                              />
                            }
                            className="h-10 rounded-xl px-3 text-[13.5px] font-semibold text-[#5c667a] transition-colors hover:bg-[#f5f3ff] hover:text-[#3f2acb] data-active:bg-[#eef1ff] data-active:font-bold data-active:text-[#5b3df2] [&_svg]:text-current"
                          >
                            <Icon aria-hidden="true" strokeWidth={1.9} />
                            <span>{item.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <div className="mt-auto min-w-0 shrink-0 border-t border-[#ece8fa] p-3 group-data-[collapsible=icon]:hidden">
              <div className="rounded-xl bg-[#f5f2ff] px-3 py-2.5 text-[11px] leading-4 font-medium break-words text-[#6c5cc4]">
                Live data will appear as each API is connected.
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="min-h-[calc(100svh-4rem)] min-w-0 bg-[#f6f7fc]">
          <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
            <SidebarTrigger className="size-9 shrink-0 rounded-xl text-[#5c667a] hover:bg-[#f1eeff] hover:text-[#5b3df2]" />
          </div>

          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pt-3 pb-6 sm:px-6 sm:pb-8 lg:px-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
