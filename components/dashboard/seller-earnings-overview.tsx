"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  ImageIcon,
  Percent,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type BestSellingProduct = {
  productId?: string
  productTitle?: string
  productImage?: string
  salesCount?: number | string
  grossAmount?: number | string
  totalEarning?: number | string
}

type SellerEarnings = {
  totalSalesCount?: number | string
  grossAmount?: number | string
  totalCommission?: number | string
  totalSellerEarning?: number | string
  bestSellingProduct?: BestSellingProduct | null
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat("en-US")

function formatCurrency(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue)
    ? priceFormatter.format(numericValue)
    : "$0.00"
}

function formatCount(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue)
    ? integerFormatter.format(numericValue)
    : "0"
}

function EarningsThumbnail({
  image,
  title,
}: {
  image?: string
  title?: string
}) {
  return (
    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8ebf5] bg-[#f7f5ff]">
      <ImageIcon aria-hidden="true" className="size-5 text-[#a5adc0]" />
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
        <img
          src={image}
          alt={`${title || "Product"} thumbnail`}
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none"
          }}
        />
      ) : null}
    </div>
  )
}

function EarningsSkeleton() {
  return (
    <div role="status" aria-label="Loading your earnings" className="space-y-4">
      <span className="sr-only">Loading your earnings…</span>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((card) => (
          <Card
            key={card}
            className="gap-4 border border-[#e8ebf5] bg-white py-4 shadow-none ring-0"
          >
            <CardHeader className="gap-3">
              <Skeleton className="h-3 w-24 bg-[#edf0f7]" />
              <CardAction>
                <Skeleton className="size-9 rounded-xl bg-[#f0eef8]" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-28 bg-[#edf0f7]" />
              <Skeleton className="mt-2.5 h-2.5 w-20 bg-[#edf0f7]" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
        <CardContent className="space-y-4 p-5">
          <Skeleton className="h-3 w-32 bg-[#edf0f7]" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-xl bg-[#f0eef8]" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-44 bg-[#edf0f7]" />
              <Skeleton className="h-3 w-28 bg-[#edf0f7]" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function EarningsErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <Card className="border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-[16px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Could not load your earnings
        </h2>
        <p
          role="alert"
          className="mt-1.5 max-w-md text-[12.5px] leading-5 text-red-700"
        >
          {message}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-5 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
        >
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Try again
        </Button>
      </CardContent>
    </Card>
  )
}

export function SellerEarningsOverview() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const sellerEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [earnings, setEarnings] = useState<SellerEarnings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !sellerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadEarnings() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/seller/earnings?email=${encodeURIComponent(sellerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load your earnings (${response.status}).`,
          )
        }

        if (
          !payload ||
          typeof payload !== "object" ||
          Array.isArray(payload)
        ) {
          throw new Error(
            "The server returned an unexpected earnings response.",
          )
        }

        if (!active) return
        setEarnings(payload as SellerEarnings)
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setEarnings(null)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your earnings. Please try again.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadEarnings()

    return () => {
      active = false
      controller.abort()
    }
  }, [sellerEmail, isSessionPending, reloadKey])

  if (isSessionPending) {
    return <EarningsSkeleton />
  }

  if (!sellerEmail) {
    return (
      <EarningsErrorState
        message="We could not determine your seller email. Please log in again."
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  if (isLoading) {
    return <EarningsSkeleton />
  }

  if (error || !earnings) {
    return (
      <EarningsErrorState
        message={error || "Could not load your earnings. Please try again."}
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  const salesCount = Number(earnings.totalSalesCount ?? 0)
  const grossAmount = earnings.grossAmount ?? 0
  const totalCommission = earnings.totalCommission ?? 0
  const totalSellerEarning = earnings.totalSellerEarning ?? 0
  const bestSeller = earnings.bestSellingProduct ?? null

  const statCards = [
    {
      label: "Gross Sales",
      value: formatCurrency(grossAmount),
      hint: "Total paid order amount",
      icon: TrendingUp,
    },
    {
      label: "Platform Commission (10%)",
      value: formatCurrency(totalCommission),
      hint: "Retained by PixelMart",
      icon: Percent,
    },
    {
      label: "Your Earnings (90%)",
      value: formatCurrency(totalSellerEarning),
      hint: "Net amount credited to you",
      icon: Wallet,
    },
    {
      label: "Paid Sales",
      value: formatCount(salesCount),
      hint: "Completed orders",
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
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
                <p className="text-[28px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] tabular-nums sm:text-[30px]">
                  {stat.value}
                </p>
                <p className="mt-2 text-[11px] font-medium text-[#98a0b1]">
                  {stat.hint}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
        <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <CardDescription className="text-[10px] font-bold tracking-[0.14em] text-[#8b94a7] uppercase">
            Best-selling product
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {bestSeller ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <EarningsThumbnail
                  image={bestSeller.productImage}
                  title={bestSeller.productTitle}
                />
                <div className="min-w-0">
                  {bestSeller.productId ? (
                    <Link
                      href={`/products/${encodeURIComponent(bestSeller.productId)}`}
                      className="line-clamp-2 text-[14px] font-bold tracking-[-0.01em] text-[#1c2638] hover:text-[#5b3df2]"
                    >
                      {bestSeller.productTitle || "Untitled product"}
                    </Link>
                  ) : (
                    <p className="line-clamp-2 text-[14px] font-bold tracking-[-0.01em] text-[#1c2638]">
                      {bestSeller.productTitle || "Untitled product"}
                    </p>
                  )}
                  <p className="mt-1 text-[12px] text-[#667187]">
                    {formatCount(bestSeller.salesCount)} paid{" "}
                    {Number(bestSeller.salesCount ?? 0) === 1
                      ? "sale"
                      : "sales"}
                  </p>
                </div>
              </div>

              <dl className="grid shrink-0 grid-cols-2 gap-4 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] px-4 py-3">
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Gross
                  </dt>
                  <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#1c2638]">
                    {formatCurrency(bestSeller.grossAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Your earning
                  </dt>
                  <dd className="mt-1 text-[13px] font-bold tabular-nums text-emerald-700">
                    {formatCurrency(bestSeller.totalEarning)}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
                <TrendingUp
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={1.8}
                />
              </span>
              <h2 className="mt-4 text-[15px] font-bold tracking-[-0.02em] text-[#1c2638]">
                No sales yet
              </h2>
              <p className="mt-1.5 max-w-md text-[12.5px] leading-5 text-[#7c8597]">
                Your best-selling product will appear here after your first
                completed sale.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
