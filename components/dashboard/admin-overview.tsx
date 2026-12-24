"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  CreditCard,
  ImageIcon,
  Package,
  Percent,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  Users,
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
import { AdminRevenueChart } from "./admin-revenue-chart"
import { dashboardConfig } from "./dashboard-config"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type AdminRecentOrder = {
  _id?: string
  productId?: string
  productTitle?: string
  productImage?: string
  buyerEmail?: string
  sellerEmail?: string
  amount?: number | string
  status?: string
  createdAt?: string
}

type AdminTopProduct = {
  _id?: string
  title?: string
  image?: string
  category?: string
  price?: number | string
  totalSales?: number | string
  status?: string
}

type AdminTopSeller = {
  sellerEmail?: string
  sellerName?: string
  paidOrders?: number | string
  grossSales?: number | string
  commission?: number | string
  sellerEarning?: number | string
}

type AdminOverviewStats = {
  totalUsers?: number | string
  buyers?: number | string
  sellers?: number | string
  products?: number | string
  pendingProducts?: number | string
  paidOrders?: number | string
  grossRevenue?: number | string
  platformCommission?: number | string
  sellerPayouts?: number | string
  totalReviews?: number | string
  pendingSellerApplications?: number | string
  recentOrders?: AdminRecentOrder[]
  topProducts?: AdminTopProduct[]
  topSellers?: AdminTopSeller[]
}

const adminOverviewConfig = dashboardConfig.admin

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const countFormatter = new Intl.NumberFormat("en-US")

function formatCurrency(value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? currencyFormatter.format(numericValue)
    : "—"
}

function formatCount(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue) ? countFormatter.format(numericValue) : "—"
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

function OrderStatusBadge({ status }: { status?: string }) {
  const normalizedStatus = (status || "unknown").trim().toLowerCase()
  const statusStyles: Record<string, string> = {
    paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
    pending: "border-amber-200 bg-amber-50 text-amber-700",
    failed: "border-red-200 bg-red-50 text-red-700",
    refunded: "border-sky-200 bg-sky-50 text-sky-700",
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 rounded-full px-2.5 text-[10.5px] font-bold capitalize",
        statusStyles[normalizedStatus] ??
          "border-[#e4e7ec] bg-[#f8fafc] text-[#475467]",
      )}
    >
      {normalizedStatus === "unknown" ? "Unknown" : normalizedStatus}
    </Badge>
  )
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

function AdminOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading admin overview"
      className="mt-7 space-y-5"
    >
      <span className="sr-only">Loading admin overview…</span>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((card) => (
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
                <Skeleton className="h-2.5 w-64 max-w-full bg-[#edf0f7]" />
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
            <div className="space-y-2 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
              <Skeleton className="h-3.5 w-28 bg-[#edf0f7]" />
              <Skeleton className="h-2.5 w-44 bg-[#edf0f7]" />
            </div>
            <div className="divide-y divide-[#eef1f7]">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="size-7 shrink-0 rounded-lg bg-[#f0eef8]" />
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
          Could not load admin overview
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
}: {
  icon: typeof ShoppingBag
  title: string
  description: string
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
    </div>
  )
}

function AdminOverviewContent({
  stats,
  adminEmail,
  refreshKey,
}: {
  stats: AdminOverviewStats
  adminEmail: string
  refreshKey: number
}) {
  const recentOrders = stats.recentOrders ?? []
  const topProducts = stats.topProducts ?? []
  const topSellers = stats.topSellers ?? []

  const statCards = [
    {
      label: "Total Users",
      value: formatCount(stats.totalUsers),
      hint: "Registered accounts",
      icon: Users,
    },
    {
      label: "Buyers",
      value: formatCount(stats.buyers),
      hint: "Buyer accounts",
      icon: Users,
    },
    {
      label: "Sellers",
      value: formatCount(stats.sellers),
      hint: "Approved seller accounts",
      icon: Store,
    },
    {
      label: "Products",
      value: formatCount(stats.products),
      hint: "Listings across the marketplace",
      icon: Package,
    },
    {
      label: "Pending Products",
      value: formatCount(stats.pendingProducts),
      hint: "Awaiting moderation",
      icon: Package,
    },
    {
      label: "Paid Orders",
      value: formatCount(stats.paidOrders),
      hint: "Completed purchases",
      icon: ShoppingBag,
    },
    {
      label: "Gross Revenue",
      value: formatCurrency(stats.grossRevenue),
      hint: "Total value of paid orders",
      icon: Wallet,
    },
    {
      label: "Platform Commission",
      value: formatCurrency(stats.platformCommission),
      hint: "10% platform share",
      icon: Percent,
    },
    {
      label: "Seller Payouts",
      value: formatCurrency(stats.sellerPayouts),
      hint: "Net earnings for sellers",
      icon: CreditCard,
    },
    {
      label: "Reviews",
      value: formatCount(stats.totalReviews),
      hint: "Submitted by buyers",
      icon: Star,
    },
    {
      label: "Pending Seller Applications",
      value: formatCount(stats.pendingSellerApplications),
      hint: "Awaiting admin review",
      icon: Store,
    },
  ]

  return (
    <>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      <AdminRevenueChart adminEmail={adminEmail} refreshKey={refreshKey} />

      <Card className="mt-5 border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
        <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <div>
            <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
              Recent orders
            </CardTitle>
            <CardDescription className="mt-1 text-[12px] text-[#667187]">
              The latest 5 orders across PixelMart.
            </CardDescription>
          </div>
          <CardAction>
            <Button
              render={<Link href="/dashboard/admin/orders" />}
              nativeButton={false}
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
            >
              View all orders
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <SectionEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Paid orders will appear here as buyers complete checkout."
            />
          ) : (
            <ul className="divide-y divide-[#eef1f7]">
              {recentOrders.map((order, index) => (
                <li
                  key={String(order._id ?? `${order.productId}-${index}`)}
                  className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductThumbnail
                      image={order.productImage}
                      title={order.productTitle}
                    />
                    <div className="min-w-0">
                      <p
                        title={order.productTitle}
                        className="truncate text-[13.5px] font-bold text-[#1c2638]"
                      >
                        {order.productTitle?.trim() || "Untitled product"}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-[#667187]">
                        <span className="truncate">
                          Buyer: {order.buyerEmail || "—"}
                        </span>
                        <span aria-hidden="true" className="text-[#c3c9d6]">
                          •
                        </span>
                        <span className="truncate">
                          Seller: {order.sellerEmail || "—"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 pl-14 sm:justify-end sm:pl-0">
                    <div className="text-right">
                      <p className="text-[13px] font-bold tabular-nums text-[#101828]">
                        {formatCurrency(order.amount)}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#98a2b3]">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-3"
                        />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
          <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
            <div>
              <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
                Top products
              </CardTitle>
              <CardDescription className="mt-1 text-[12px] text-[#667187]">
                The 5 products with the most paid sales.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {topProducts.length === 0 ? (
              <SectionEmptyState
                icon={Package}
                title="No products yet"
                description="Seller products will appear here once they are submitted."
              />
            ) : (
              <ol className="divide-y divide-[#eef1f7]">
                {topProducts.map((product, index) => {
                  const productTitle =
                    product.title?.trim() || "Untitled product"
                  const isPublic =
                    product.status?.trim().toLowerCase() === "approved"

                  return (
                    <li
                      key={String(product._id ?? `${productTitle}-${index}`)}
                      className="flex items-center gap-3 px-5 py-3.5"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#f1eeff] text-[11px] font-extrabold text-[#5b3df2]">
                        {index + 1}
                      </span>
                      <ProductThumbnail
                        image={product.image}
                        title={productTitle}
                      />
                      <div className="min-w-0 flex-1">
                        {product._id && isPublic ? (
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
                        <p className="mt-0.5 truncate text-[11.5px] text-[#667187]">
                          {product.category?.trim() || "Uncategorized"} ·{" "}
                          {formatCount(product.totalSales)}{" "}
                          {Number(product.totalSales ?? 0) === 1
                            ? "sale"
                            : "sales"}
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-[12.5px] font-bold tabular-nums text-[#101828]">
                        {formatCurrency(product.price)}
                      </p>
                    </li>
                  )
                })}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
          <CardHeader className="border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
            <div>
              <CardTitle className="text-[15px] font-bold tracking-[-0.01em] text-[#1c2638]">
                Top sellers
              </CardTitle>
              <CardDescription className="mt-1 text-[12px] text-[#667187]">
                The 5 sellers ranked by paid sales.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {topSellers.length === 0 ? (
              <SectionEmptyState
                icon={Store}
                title="No seller sales yet"
                description="Top sellers will be ranked here after paid orders come in."
              />
            ) : (
              <ol className="divide-y divide-[#eef1f7]">
                {topSellers.map((seller, index) => {
                  const sellerName =
                    seller.sellerName?.trim() || "Unnamed seller"
                  const paidOrders = Number(seller.paidOrders ?? 0)

                  return (
                    <li
                      key={String(
                        seller.sellerEmail ?? `${sellerName}-${index}`,
                      )}
                      className="flex items-center gap-3 px-5 py-3.5"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#f1eeff] text-[11px] font-extrabold text-[#5b3df2]">
                        {index + 1}
                      </span>
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#e8ebf5] bg-[#f7f5ff] text-[#5b3df2]">
                        <Store
                          aria-hidden="true"
                          className="size-[18px]"
                          strokeWidth={1.9}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          title={sellerName}
                          className="truncate text-[13.5px] font-bold tracking-[-0.01em] text-[#1c2638]"
                        >
                          {sellerName}
                        </p>
                        <p
                          title={seller.sellerEmail}
                          className="mt-0.5 truncate text-[11.5px] text-[#667187]"
                        >
                          {seller.sellerEmail || "—"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[13px] font-bold tabular-nums text-[#101828]">
                          {formatCurrency(seller.grossSales)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#667187]">
                          {formatCount(paidOrders)} paid{" "}
                          {paidOrders === 1 ? "order" : "orders"}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export function AdminOverview() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminEmail = session?.user?.email?.trim().toLowerCase() || ""
  const firstName = session?.user?.name?.trim().split(/\s+/)[0]
  const heading = firstName ? `Welcome back, ${firstName}` : "Admin overview"

  const [stats, setStats] = useState<AdminOverviewStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !adminEmail) return

    const controller = new AbortController()
    let active = true

    async function loadStats() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/admin/stats?email=${encodeURIComponent(adminEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load admin overview (${response.status}).`,
          )
        }

        if (
          !payload ||
          typeof payload !== "object" ||
          Array.isArray(payload)
        ) {
          throw new Error(
            "The server returned an unexpected admin overview response.",
          )
        }

        if (!active) return
        setStats(payload as AdminOverviewStats)
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setStats(null)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load admin overview. Please try again.",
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
  }, [adminEmail, isSessionPending, reloadKey])

  const showLoading =
    isSessionPending || (Boolean(adminEmail) && isLoading)
  const errorMessage = !adminEmail && !isSessionPending
    ? "We could not determine your admin email. Please log in again."
    : error || "Could not load admin overview. Please try again."

  return (
    <section
      aria-labelledby="admin-overview-heading"
      className="flex w-full flex-col"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Overview
          </p>
          <h1
            id="admin-overview-heading"
            className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]"
          >
            {heading}
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            {adminOverviewConfig.description}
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
            {adminOverviewConfig.label} workspace
          </Badge>
        </div>
      </div>

      {showLoading ? (
        <AdminOverviewSkeleton />
      ) : error || !adminEmail || !stats ? (
        <OverviewErrorState
          message={errorMessage}
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : (
        <AdminOverviewContent
          stats={stats}
          adminEmail={adminEmail}
          refreshKey={reloadKey}
        />
      )}
    </section>
  )
}
