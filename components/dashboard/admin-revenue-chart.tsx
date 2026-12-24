"use client"

import { useEffect, useState } from "react"
import { AlertCircle, BarChart3, RefreshCw } from "lucide-react"

import { apiFetch } from "@/lib/api-fetch"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

const REVENUE_CHART_DAYS = 30

type RevenueChartRow = {
  date: string
  orders: number
  revenue: number
  commission: number
}

type AdminRevenueChartProps = {
  adminEmail: string
  refreshKey?: number
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const compactCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
})

const countFormatter = new Intl.NumberFormat("en-US")

const longDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const axisDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

function formatCurrency(value: number) {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0)
}

function formatCompactCurrency(value: number) {
  return compactCurrencyFormatter.format(Number.isFinite(value) ? value : 0)
}

function formatCount(value: number) {
  return countFormatter.format(Number.isFinite(value) ? value : 0)
}

function parseChartDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(Date.UTC(year, month - 1, day))

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null
  }

  return parsed
}

function formatLongDate(date: string) {
  const parsed = parseChartDate(date)
  return parsed ? longDateFormatter.format(parsed) : date
}

function formatAxisDate(date: string) {
  const parsed = parseChartDate(date)
  return parsed ? axisDateFormatter.format(parsed) : date
}

function toNonNegativeNumber(value: unknown) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : 0
}

function normalizeRows(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("The server returned an unexpected revenue chart response.")
  }

  const rawRows = (payload as { rows?: unknown }).rows
  if (!Array.isArray(rawRows)) {
    throw new Error("The server returned an unexpected revenue chart response.")
  }

  return rawRows
    .filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object" && !Array.isArray(row)
    )
    .map((row) => ({
      date: typeof row.date === "string" ? row.date.trim() : "",
      orders: Math.round(toNonNegativeNumber(row.orders)),
      revenue: toNonNegativeNumber(row.revenue),
      commission: toNonNegativeNumber(row.commission),
    }))
    .filter((row) => parseChartDate(row.date) !== null)
    .sort((first, second) => first.date.localeCompare(second.date))
}

function RevenueChartSkeleton() {
  return (
    <div role="status" aria-label="Loading revenue chart" className="space-y-5">
      <span className="sr-only">Loading revenue chart…</span>

      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="space-y-2">
            <Skeleton className="h-2.5 w-20 bg-[#edf0f7]" />
            <Skeleton className="h-6 w-28 bg-[#edf0f7]" />
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="flex h-56 w-11 shrink-0 flex-col justify-between sm:h-64 sm:w-12">
          {[0, 1, 2, 3, 4].map((tick) => (
            <Skeleton key={tick} className="h-2 w-9 bg-[#edf0f7]" />
          ))}
        </div>
        <div className="flex h-56 min-w-0 flex-1 items-end gap-[3px] sm:h-64 sm:gap-1.5">
          {Array.from({ length: REVENUE_CHART_DAYS }).map((_, index) => (
            <Skeleton
              key={index}
              className="min-w-0 flex-1 rounded-t-[5px] bg-[#f1eefb]"
              style={{ height: `${22 + ((index * 17 + 9) % 58)}%` }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-between gap-4 pl-[56px] sm:pl-[60px]">
        {[0, 1, 2, 3, 4].map((label) => (
          <Skeleton key={label} className="h-2.5 w-12 bg-[#edf0f7]" />
        ))}
      </div>
    </div>
  )
}

function RevenueChartError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-red-100 text-red-600">
        <AlertCircle aria-hidden="true" className="size-5" />
      </span>
      <h3 className="mt-3 text-[14px] font-bold tracking-[-0.02em] text-[#1c2638]">
        Could not load revenue chart
      </h3>
      <p
        role="alert"
        className="mt-1 max-w-md text-[12px] leading-5 text-red-700"
      >
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-4 h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
      >
        <RefreshCw aria-hidden="true" className="size-3.5" />
        Try again
      </Button>
    </div>
  )
}

function RevenueChartEmpty() {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
        <BarChart3 aria-hidden="true" className="size-5" strokeWidth={1.8} />
      </span>
      <h3 className="mt-3 text-[14px] font-bold tracking-[-0.02em] text-[#1c2638]">
        No paid orders in the last 30 days
      </h3>
      <p className="mt-1 max-w-sm text-[12px] leading-5 text-[#7c8597]">
        Revenue will appear here once buyers complete checkout.
      </p>
    </div>
  )
}

function RevenueBarChart({ rows }: { rows: RevenueChartRow[] }) {
  const [activeDate, setActiveDate] = useState<string | null>(() => {
    const latestPaidDay = [...rows].reverse().find((row) => row.orders > 0)
    return latestPaidDay?.date ?? rows[rows.length - 1]?.date ?? null
  })

  const totals = rows.reduce(
    (accumulator, row) => ({
      orders: accumulator.orders + row.orders,
      revenue: accumulator.revenue + row.revenue,
      commission: accumulator.commission + row.commission,
    }),
    { orders: 0, revenue: 0, commission: 0 }
  )

  const maxRevenue = Math.max(...rows.map((row) => row.revenue), 0)
  const scaleMax = maxRevenue > 0 ? maxRevenue : 1
  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((fraction) => scaleMax * fraction)
  const activeRow =
    rows.find((row) => row.date === activeDate) ?? rows[rows.length - 1]
  const labelIndexes = Array.from(
    new Set(
      [0, 0.25, 0.5, 0.75, 1].map((fraction) =>
        Math.round((rows.length - 1) * fraction)
      )
    )
  )

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#98a0b1] uppercase">
              Revenue (USD)
            </p>
            <p className="mt-1 text-[22px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] tabular-nums">
              {formatCurrency(totals.revenue)}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#98a0b1] uppercase">
              Paid orders
            </p>
            <p className="mt-1 text-[22px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] tabular-nums">
              {formatCount(totals.orders)}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#98a0b1] uppercase">
              Commission
            </p>
            <p className="mt-1 text-[22px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] tabular-nums">
              {formatCurrency(totals.commission)}
            </p>
          </div>
        </div>

        <div className="w-full rounded-xl border border-[#e8ebf5] bg-[#fbfcff] px-3.5 py-2.5 lg:w-auto lg:max-w-[280px] lg:min-w-[220px]">
          <p className="text-[10px] font-bold tracking-[0.12em] text-[#98a0b1] uppercase">
            Selected day
          </p>
          <p className="mt-1 text-[12.5px] font-bold text-[#1c2638]">
            {activeRow ? formatLongDate(activeRow.date) : "—"}
          </p>
          {activeRow ? (
            <p className="mt-0.5 text-[11.5px] text-[#667187]">
              <span className="font-semibold text-[#1c2638] tabular-nums">
                {formatCurrency(activeRow.revenue)}
              </span>{" "}
              revenue · {formatCount(activeRow.orders)} paid{" "}
              {activeRow.orders === 1 ? "order" : "orders"}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <div className="flex h-56 w-11 shrink-0 flex-col justify-between text-right text-[10px] leading-none font-medium text-[#98a0b1] tabular-nums sm:h-64 sm:w-12 sm:text-[10.5px]">
          {yTicks.map((tick, index) => (
            <span key={index}>{formatCompactCurrency(tick)}</span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-56 sm:h-64">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col justify-between"
            >
              {yTicks.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-full border-t",
                    index === yTicks.length - 1
                      ? "border-[#e4e8f1]"
                      : "border-dashed border-[#eef1f7]"
                  )}
                />
              ))}
            </div>

            <TooltipProvider delay={80}>
              <div className="relative flex h-full items-end gap-[3px] sm:gap-1.5">
                {rows.map((row) => {
                  const hasRevenue = row.revenue > 0
                  const barHeight = hasRevenue
                    ? Math.max((row.revenue / scaleMax) * 100, 2.5)
                    : 2
                  const isSelected = activeRow?.date === row.date
                  const orderLabel = `${formatCount(row.orders)} paid ${
                    row.orders === 1 ? "order" : "orders"
                  }`

                  return (
                    <Tooltip key={row.date}>
                      <TooltipTrigger
                        render={
                          <button
                            type="button"
                            aria-label={`${formatLongDate(row.date)}: ${formatCurrency(row.revenue)} USD revenue from ${orderLabel}`}
                            onMouseEnter={() => setActiveDate(row.date)}
                            onFocus={() => setActiveDate(row.date)}
                            onClick={() => setActiveDate(row.date)}
                            className="group relative flex h-full min-w-0 flex-1 cursor-pointer items-end rounded-t-md outline-none focus-visible:ring-2 focus-visible:ring-[#5b3df2]/45 focus-visible:ring-offset-2"
                          >
                            <span
                              style={{ height: `${barHeight}%` }}
                              className={cn(
                                "block w-full rounded-t-[5px] transition-[height,background-color] duration-300 ease-out",
                                !hasRevenue
                                  ? isSelected
                                    ? "bg-[#cbd3e3]"
                                    : "bg-[#e8ecf4]"
                                  : isSelected
                                    ? "bg-[#5b3df2]"
                                    : "bg-[#8b78f7] group-hover:bg-[#6c55f3] group-data-[popup-open]:bg-[#5b3df2]"
                              )}
                            />
                          </button>
                        }
                      />
                      <TooltipContent
                        side="top"
                        sideOffset={10}
                        className="flex-col items-start gap-1 rounded-xl px-3 py-2.5 text-left shadow-xl"
                      >
                        <p className="text-[11px] font-medium text-white/65">
                          {formatLongDate(row.date)}
                        </p>
                        <p className="text-[13px] font-bold text-white tabular-nums">
                          {formatCurrency(row.revenue)}{" "}
                          <span className="text-[11px] font-medium text-white/70">
                            USD revenue
                          </span>
                        </p>
                        <p className="text-[11px] text-white/80">
                          {orderLabel}
                        </p>
                        <p className="text-[11px] text-white/60">
                          Commission: {formatCurrency(row.commission)}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </TooltipProvider>
          </div>

          <div aria-hidden="true" className="relative mt-2 h-4">
            {labelIndexes.map((index) => {
              const row = rows[index]
              const isFirst = index === 0
              const isLast = index === rows.length - 1

              return (
                <span
                  key={row.date}
                  className={cn(
                    "absolute top-0 text-[10px] font-medium whitespace-nowrap text-[#98a0b1] tabular-nums",
                    isFirst ? "left-0" : isLast ? "right-0" : "-translate-x-1/2"
                  )}
                  style={
                    isFirst || isLast
                      ? undefined
                      : { left: `${((index + 0.5) / rows.length) * 100}%` }
                  }
                >
                  {formatAxisDate(row.date)}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AdminRevenueChart({
  adminEmail,
  refreshKey = 0,
}: AdminRevenueChartProps) {
  const [rows, setRows] = useState<RevenueChartRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    if (!adminEmail) return

    const controller = new AbortController()
    let active = true

    async function loadRevenueChart() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/admin/revenue-chart?email=${encodeURIComponent(adminEmail)}&days=${REVENUE_CHART_DAYS}`,
          { method: "GET", signal: controller.signal }
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load revenue chart (${response.status}).`
          )
        }

        const normalizedRows = normalizeRows(payload)
        if (!active) return
        setRows(normalizedRows)
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setRows([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load revenue chart. Please try again."
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadRevenueChart()

    return () => {
      active = false
      controller.abort()
    }
  }, [adminEmail, refreshKey, retryKey])

  const totalOrders = rows.reduce((sum, row) => sum + row.orders, 0)
  const missingEmailMessage = !adminEmail
    ? "We could not determine your admin email. Please log in again."
    : ""

  return (
    <Card className="mt-5 border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
      <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
        <div>
          <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
            Revenue overview
          </CardTitle>
          <CardDescription className="mt-1 text-[12px] text-[#667187]">
            Daily paid order revenue for the last 30 days, grouped by UTC day
            (USD).
          </CardDescription>
        </div>
        <CardAction>
          <Badge
            variant="secondary"
            className="h-6 rounded-full bg-[#efeaff] px-2.5 text-[10px] font-bold tracking-[0.08em] text-[#5b3df2] uppercase"
          >
            USD · 30 days
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="px-5 py-5">
        {missingEmailMessage ? (
          <RevenueChartError
            message={missingEmailMessage}
            onRetry={() => setRetryKey((current) => current + 1)}
          />
        ) : isLoading ? (
          <RevenueChartSkeleton />
        ) : error ? (
          <RevenueChartError
            message={error}
            onRetry={() => setRetryKey((current) => current + 1)}
          />
        ) : rows.length === 0 || totalOrders === 0 ? (
          <RevenueChartEmpty />
        ) : (
          <RevenueBarChart rows={rows} />
        )}
      </CardContent>
    </Card>
  )
}
