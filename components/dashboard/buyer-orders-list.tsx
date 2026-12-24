"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  Download,
  ImageIcon,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type BuyerOrder = {
  _id: string
  productId?: string
  productTitle?: string
  productImage?: string
  amount?: number
  status?: string
  downloadFileUrl?: string
  createdAt?: string
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatPrice(value: unknown) {
  const num = Number(value)
  return Number.isFinite(num) ? priceFormatter.format(num) : "—"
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

function OrderThumbnail({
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

function BuyerOrdersSkeleton() {
  return (
    <div role="status" aria-label="Loading orders" className="space-y-3">
      <span className="sr-only">Loading orders…</span>
      <Card className="overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
        <div className="space-y-4 p-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-xl bg-[#eef0f8]" />
                <Skeleton className="h-4 w-48 bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
              <Skeleton className="h-6 w-16 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-9 w-28 rounded-xl bg-[#edf0f7]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

export function BuyerOrdersList() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const buyerEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [orders, setOrders] = useState<BuyerOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadOrders() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/orders/mine?email=${encodeURIComponent(buyerEmail)}`,
          { method: "GET", signal: controller.signal },
        )

        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              "Failed to load your orders.",
          )
        }

        if (!active) return
        setOrders(Array.isArray(payload) ? (payload as BuyerOrder[]) : [])
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setOrders([])
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your orders.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadOrders()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isSessionPending, reloadKey])

  const showLoading = isSessionPending || (Boolean(buyerEmail) && isLoading)

  if (showLoading) {
    return <BuyerOrdersSkeleton />
  }

  if (error) {
    return (
      <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
            <AlertCircle aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[17px] font-bold text-[#1c2638]">
            Could not load orders
          </h2>
          <p role="alert" className="mt-1.5 max-w-md text-[13px] text-red-700">
            {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((current) => current + 1)}
            className="mt-5 h-9 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467]"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (orders.length === 0) {
    return (
      <Card className="border border-dashed border-[#dcd5fb] bg-white/75 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
            <ShoppingBag aria-hidden="true" className="size-6" strokeWidth={1.8} />
          </span>
          <h2 className="mt-5 text-[18px] font-bold tracking-[-0.02em] text-[#1c2638]">
            No purchases yet
          </h2>
          <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
            Digital products you purchase on PixelMart will appear here with
            instant download links.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#5b3df2] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#4f32e9]"
          >
            Explore Products
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.38)] ring-0 md:block">
        <Table>
          <TableHeader className="bg-[#f8f9fd]">
            <TableRow className="border-[#eef1f7] hover:bg-transparent">
              <TableHead className="px-5 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Product
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Amount
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Status
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Purchased
              </TableHead>
              <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Download
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order._id}
                className="border-[#eef1f7] hover:bg-[#fafbff]"
              >
                <TableCell className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <OrderThumbnail
                      image={order.productImage}
                      title={order.productTitle}
                    />
                    {order.productId ? (
                      <Link
                        href={`/products/${encodeURIComponent(order.productId)}`}
                        className="max-w-[260px] truncate text-[13.5px] font-bold text-[#101828] hover:text-[#5b3df2]"
                      >
                        {order.productTitle || "Untitled product"}
                      </Link>
                    ) : (
                      <span className="max-w-[260px] truncate text-[13.5px] font-bold text-[#101828]">
                        {order.productTitle || "Untitled product"}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3.5 text-[13.5px] font-bold text-[#101828] tabular-nums">
                  {formatPrice(order.amount)}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <Badge
                    variant="outline"
                    className="h-6 rounded-full border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-700 capitalize"
                  >
                    {order.status || "paid"}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3.5 text-[12.5px] text-[#667187]">
                  {formatDate(order.createdAt)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right">
                  {order.downloadFileUrl ? (
                    <a
                      href={order.downloadFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#5b3df2] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#4f32e9]"
                    >
                      <Download aria-hidden="true" className="size-3.5" />
                      Download
                    </a>
                  ) : (
                    <span className="text-[12px] text-[#98a2b3]">
                      Unavailable
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="space-y-3 md:hidden">
        {orders.map((order) => (
          <Card
            key={order._id}
            className="border border-[#e8ebf5] bg-white py-0 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.35)] ring-0"
          >
            <CardContent className="space-y-3.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <OrderThumbnail
                    image={order.productImage}
                    title={order.productTitle}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-[#101828]">
                      {order.productTitle || "Untitled product"}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-bold text-[#5b3df2] tabular-nums">
                      {formatPrice(order.amount)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="h-6 rounded-full border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-700 capitalize"
                >
                  {order.status || "paid"}
                </Badge>
              </div>

              <div className="flex items-center justify-between border-t border-[#eef1f7] pt-3 text-[12px] text-[#667187]">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays aria-hidden="true" className="size-3.5" />
                  {formatDate(order.createdAt)}
                </span>
                {order.downloadFileUrl ? (
                  <a
                    href={order.downloadFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#5b3df2] px-3 text-[12px] font-semibold text-white hover:bg-[#4f32e9]"
                  >
                    <Download aria-hidden="true" className="size-3.5" />
                    Download
                  </a>
                ) : (
                  <span>Unavailable</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
