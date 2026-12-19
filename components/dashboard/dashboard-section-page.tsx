import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  dashboardSections,
  type DashboardSectionPath,
} from "./dashboard-config"

export function DashboardSectionPage({
  path,
  action,
  children,
}: {
  path: DashboardSectionPath
  action?: ReactNode
  children?: ReactNode
}) {
  const section = dashboardSections[path]
  const Icon = section.icon

  return (
    <section className="flex w-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Dashboard
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]">
            {section.title}
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            {section.description}
          </p>
        </div>
        {action ? (
          <div className="shrink-0 pt-1 sm:pt-2">{action}</div>
        ) : null}
      </div>

      {children ? (
        <div className="mt-7">{children}</div>
      ) : (
        <Card className="mt-7 border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[330px] flex-col items-center justify-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
              <Icon
                aria-hidden="true"
                className="size-6"
                strokeWidth={1.8}
              />
            </span>
            <h2 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
              {section.emptyTitle}
            </h2>
            <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
              {section.emptyDescription}
            </p>
            <Badge
              variant="secondary"
              className="mt-5 h-6 rounded-full bg-[#f5f2ff] px-2.5 text-[10px] font-bold tracking-[0.08em] text-[#6c5cc4] uppercase"
            >
              API connection pending
            </Badge>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
