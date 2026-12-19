"use client"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { dashboardConfig, type DashboardRole } from "./dashboard-config"

export function DashboardOverview({ role }: { role: DashboardRole }) {
  const { data: session } = authClient.useSession()
  const config = dashboardConfig[role]
  const firstName = session?.user?.name?.trim().split(/\s+/)[0]
  const heading = firstName
    ? `Welcome back, ${firstName}`
    : "Welcome to your dashboard"

  return (
    <section className="flex w-full flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Overview
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]">
            {heading}
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            {config.description} Live metrics will appear as the API is
            connected.
          </p>
        </div>
        <Badge
          variant="secondary"
          className="h-6 w-fit rounded-full bg-[#efeaff] px-2.5 text-[10px] font-bold tracking-[0.08em] text-[#5b3df2] uppercase"
        >
          {config.label} workspace
        </Badge>
      </div>

      <div
        className={cn(
          "mt-7 grid gap-4 sm:grid-cols-2",
          config.stats.length > 4 ? "xl:grid-cols-3" : "xl:grid-cols-4",
        )}
      >
        {config.stats.map((stat) => {
          const Icon = stat.icon

          return (
            <Card
              key={stat.label}
              className="gap-4 border border-[#e8ebf5] bg-white py-4 shadow-[0_14px_36px_-30px_rgba(15,23,42,0.5)] ring-0"
            >
              <CardHeader className="gap-3">
                <CardDescription className="text-[12px] font-semibold text-[#667187]">
                  {stat.label}
                </CardDescription>
                <CardAction>
                  <span className="grid size-9 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                    <Icon
                      aria-hidden="true"
                      className="size-[18px]"
                      strokeWidth={1.9}
                    />
                  </span>
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className="text-[34px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a]">
                  —
                </p>
                <p className="mt-2 text-[11px] font-medium text-[#98a0b1]">
                  Awaiting API data
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
