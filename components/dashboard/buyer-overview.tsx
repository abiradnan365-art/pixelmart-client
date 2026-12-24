"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Compass,
  Heart,
  ImageIcon,
  RefreshCw,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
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
import { dashboardConfig } from "./dashboard-config"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type BuyerRecentOrder = {
  _id?: string
  productId?: string
  productTitle?: string
  productImage?: string
  category?: string
  amount?: number | string
  status?: string
  createdAt?: string
}

type BuyerWishlistProduct = {
  _id?: string
  title?: string
  image?: string
  category?: string
  price?: number | string
  rating?: number | string
  totalSales?: number | string
  sellerName?: string
}

type BuyerOverviewStats = {
  totalPaidOrders?: number | string
  totalSpent?: number | string
  wishlistCount?: number | string
  reviewsCount?: number | string
  recentOrders?: BuyerRecentOrder[]
  recentWishlistProducts?: BuyerWishlistProduct[]
}

const buyerOverviewConfig = dashboardConfig.buyer

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const countFormatter = new Intl.NumberFormat("en-US")

function formatCurrency(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue)
    ? currencyFormatter.format(numericValue)
    : "$0.00"
}

function formatCount(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue) ? countFormatter.format(numericValue) : "0"
}

function formatRating(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue) ? numericValue.toFixed(1) : "0.0"
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function ProductThumbnail({
  image,
  title,
}: {
  image?: string
  title?: string
}) {
  return (
    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8ebf5] bg-[#f7f5ff]">
      <ImageIcon aria-hidden="true" className="size-4 text-[#a5adc0]" />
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

function BuyerOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading buyer overview"
      className="mt-7 space-y-5"
    >
      <span className="sr-only">Loading buyer overview…</span>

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
        <div className="flex items-center justify-between gap-3 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
            <Skeleton className="h-2.5 w-48 bg-[#edf0f7]" />
          </div>
          <Skeleton className="h-9 w-28 rounded-xl bg-[#edf0f7]" />
        </div>
        <div className="divide-y divide-[#eef1f7]">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3 px-5 py-3.5">
              <Skeleton className="size-11 shrink-0 rounded-xl bg-[#f0eef8]" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3.5 w-44 max-w-full bg-[#edf0f7]" />
                <Skeleton className="h-2.5 w-56 max-w-full bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-4 w-20 bg-[#edf0f7]" />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((card) => (
          <Card
            key={card}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-28 bg-[#edf0f7]" />
                <Skeleton className="h-2.5 w-44 bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-8 w-24 rounded-xl bg-[#edf0f7]" />
            </div>
            <div className="divide-y divide-[#eef1f7]">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="size-11 shrink-0 rounded-xl bg-[#f0eef8]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-36 max-w-full bg-[#edf0f7]" />
                    <Skeleton className="h-2.5 w-28 bg-[#edf0f7]" />
                  </div>
                  <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function OverviewErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <Card className="mt-7 border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-[16px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Could not load buyer overview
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

function SectionEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof ShoppingBag
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
      </span>
      <h3 className="mt-3 text-[14px] font-bold tracking-[-0.02em] text-[#1c2638]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-[12px] leading-5 text-[#7c8597]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

const buyerQuickLinks = [
  {
    title: "Explore Products",
    description: "Discover new digital assets.",
    href: "/explore",
    icon: Compass,
  },
  {
    title: "Orders",
    description: "View purchases and downloads.",
    href: "/dashboard/buyer/orders",
    icon: ShoppingBag,
  },
  {
    title: "Wishlist",
    description: "Return to your saved products.",
    href: "/dashboard/buyer/wishlist",
    icon: Heart,
  },
  {
    title: "Reviews",
    description: "Manage the feedback you shared.",
    href: "/dashboard/buyer/reviews",
    icon: Star,
  },
] as const

function BuyerOverviewContent({ stats }: { stats: BuyerOverviewStats }) {
  const recentOrders = stats.recentOrders ?? []
  const recentWishlist = stats.recentWishlistProducts ?? []

  const statCards = [
    {
      label: "Orders",
      value: formatCount(stats.totalPaidOrders),
      hint: "Paid purchases",
      icon: ShoppingBag,
    },
    {
      label: "Total Spent",
      value: formatCurrency(stats.totalSpent),
      hint: "Across all paid orders",
      icon: Wallet,
    },
    {
      label: "Wishlist",
      value: formatCount(stats.wishlistCount),
      hint: "Saved products",
      icon: Heart,
    },
    {
      label: "Reviews",
      value: formatCount(stats.reviewsCount),
      hint: "Reviews you have written",
      icon: Star,
    },
  ]

  return (
    <>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
                <p className="text-[28px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] tabular-nums">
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

      <Card className="mt-5 border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
        <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <div>
            <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
              Recent orders
            </CardTitle>
            <CardDescription className="mt-1 text-[12px] text-[#667187]">
              Your latest 5 paid purchases.
            </CardDescription>
          </div>
          <CardAction>
            <Button
              render={<Link href="/dashboard/buyer/orders" />}
              nativeButton={false}
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
            >
              View Orders
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <SectionEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Your paid purchases will appear here after checkout."
              action={
                <Button
                  render={<Link href="/explore" />}
                  nativeButton={false}
                  className="h-9 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[12.5px] font-bold text-white hover:bg-[#4f32e9]"
                >
                  Explore Products
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-[#eef1f7]">
              {recentOrders.map((order, index) => {
                const productTitle =
                  order.productTitle?.trim() || "Untitled product"
                const status = order.status?.trim() || "paid"

                return (
                  <li
                    key={String(order._id ?? `${order.productId}-${index}`)}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductThumbnail
                        image={order.productImage}
                        title={productTitle}
                      />
                      <div className="min-w-0">
                        {order.productId ? (
                          <Link
                            href={`/products/${encodeURIComponent(order.productId)}`}
                            title={productTitle}
                            className="block truncate text-[13.5px] font-bold text-[#1c2638] hover:text-[#5b3df2]"
                          >
                            {productTitle}
                          </Link>
                        ) : (
                          <p
                            title={productTitle}
                            className="truncate text-[13.5px] font-bold text-[#1c2638]"
                          >
                            {productTitle}
                          </p>
                        )}
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-[#667187]">
                          <span className="truncate">
                            {order.category?.trim() || "Uncategorized"}
                          </span>
                          <span aria-hidden="true" className="text-[#c3c9d6]">
                            •
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays
                              aria-hidden="true"
                              className="size-3"
                            />
                            {formatDate(order.createdAt)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 pl-14 sm:justify-end sm:pl-0">
                      <p className="text-[13px] font-bold tabular-nums text-[#101828]">
                        {formatCurrency(order.amount)}
                      </p>
                      <Badge
                        variant="outline"
                        className="h-6 rounded-full border-emerald-200 bg-emerald-50 px-2.5 text-[10.5px] font-bold capitalize text-emerald-700"
                      >
                        {status}
                      </Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
          <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
            <div>
              <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
                Wishlist
              </CardTitle>
              <CardDescription className="mt-1 text-[12px] text-[#667187]">
                Your 4 most recently saved products.
              </CardDescription>
            </div>
            <CardAction>
              <Button
                render={<Link href="/dashboard/buyer/wishlist" />}
                nativeButton={false}
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
              >
                View Wishlist
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="p-0">
            {recentWishlist.length === 0 ? (
              <SectionEmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Tap the heart on any approved product to save it here for later."
                action={
                  <Button
                    render={<Link href="/explore" />}
                    nativeButton={false}
                    variant="outline"
                    className="h-9 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
                  >
                    Browse Products
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-[#eef1f7]">
                {recentWishlist.map((product, index) => {
                  const productTitle =
                    product.title?.trim() || "Untitled product"

                  return (
                    <li
                      key={String(product._id ?? `${productTitle}-${index}`)}
                      className="flex items-center gap-3 px-5 py-3.5"
                    >
                      <ProductThumbnail
                        image={product.image}
                        title={productTitle}
                      />
                      <div className="min-w-0 flex-1">
                        {product._id ? (
                          <Link
                            href={`/products/${encodeURIComponent(product._id)}`}
                            title={productTitle}
                            className="block truncate text-[13.5px] font-bold tracking-[-0.01em] text-[#1c2638] hover:text-[#5b3df2]"
                          >
                            {productTitle}
                          </Link>
                        ) : (
                          <p
                            title={productTitle}
                            className="truncate text-[13.5px] font-bold tracking-[-0.01em] text-[#1c2638]"
                          >
                            {productTitle}
                          </p>
                        )}
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-[#667187]">
                          <span className="truncate">
                            {product.category?.trim() || "Uncategorized"}
                          </span>
                          <span aria-hidden="true" className="text-[#c3c9d6]">
                            •
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star
                              aria-hidden="true"
                              className="size-3 fill-amber-400 text-amber-400"
                            />
                            {formatRating(product.rating)}
                          </span>
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-[13px] font-bold tabular-nums text-[#101828]">
                        {formatCurrency(product.price)}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
          <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
            <div>
              <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
                Quick links
              </CardTitle>
              <CardDescription className="mt-1 text-[12px] text-[#667187]">
                Jump back to your buyer workspace.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {buyerQuickLinks.map((link) => {
                const Icon = link.icon

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center gap-3 rounded-xl border border-[#e8ebf5] bg-white px-3.5 py-3 transition-colors hover:border-[#d8d0fb] hover:bg-[#faf9ff]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                      <Icon
                        aria-hidden="true"
                        className="size-[17px]"
                        strokeWidth={1.9}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-bold text-[#1c2638] group-hover:text-[#5b3df2]">
                        {link.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#7c8597]">
                        {link.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-[#a5adc0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#5b3df2]"
                    />
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export function BuyerOverview() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const buyerEmail = session?.user?.email?.trim().toLowerCase() || ""
  const firstName = session?.user?.name?.trim().split(/\s+/)[0]
  const heading = firstName ? `Welcome back, ${firstName}` : "Buyer overview"

  const [stats, setStats] = useState<BuyerOverviewStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadStats() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/dashboard/buyer?email=${encodeURIComponent(buyerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load buyer overview (${response.status}).`,
          )
        }

        if (
          !payload ||
          typeof payload !== "object" ||
          Array.isArray(payload)
        ) {
          throw new Error(
            "The server returned an unexpected buyer overview response.",
          )
        }

        if (!active) return
        setStats(payload as BuyerOverviewStats)
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setStats(null)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load buyer overview. Please try again.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadStats()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isSessionPending, reloadKey])

  const showLoading = isSessionPending || (Boolean(buyerEmail) && isLoading)
  const errorMessage =
    !buyerEmail && !isSessionPending
      ? "We could not determine your buyer email. Please log in again."
      : error || "Could not load buyer overview. Please try again."

  return (
    <section
      aria-labelledby="buyer-overview-heading"
      className="flex w-full flex-col"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Overview
          </p>
          <h1
            id="buyer-overview-heading"
            className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]"
          >
            {heading}
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            {buyerOverviewConfig.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={showLoading}
            onClick={() => setReloadKey((current) => current + 1)}
            className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
          >
            <RefreshCw
              aria-hidden="true"
              className={cn("size-3.5", isLoading && "animate-spin")}
            />
            Refresh
          </Button>
          <Badge
            variant="secondary"
            className="h-6 w-fit rounded-full bg-[#efeaff] px-2.5 text-[10px] font-bold tracking-[0.08em] text-[#5b3df2] uppercase"
          >
            {buyerOverviewConfig.label} workspace
          </Badge>
        </div>
      </div>

      {showLoading ? (
        <BuyerOverviewSkeleton />
      ) : error || !buyerEmail || !stats ? (
        <OverviewErrorState
          message={errorMessage}
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : (
        <BuyerOverviewContent stats={stats} />
      )}
    </section>
  )
}
