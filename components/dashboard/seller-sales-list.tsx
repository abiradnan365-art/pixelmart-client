"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  ImageIcon,
  Plus,
  RefreshCw,
  TrendingUp,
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

type SellerSale = {
  _id: string
  productId?: string
  productTitle?: string
  productImage?: string
  buyerEmail?: string
  amount?: number | string
  commission?: number | string
  sellerEarning?: number | string
  status?: string
  createdAt?: string
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatCurrency(value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? priceFormatter.format(numericValue)
    : "—"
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

function SaleThumbnail({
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

function SellerSalesSkeleton() {
  return (
    <div role="status" aria-label="Loading your sales">
      <span className="sr-only">Loading your sales…</span>

      <div className="hidden overflow-hidden rounded-xl border border-[#e8ebf5] bg-white xl:block">
        <div className="grid grid-cols-[56px_minmax(180px,1.4fr)_minmax(150px,1fr)_100px_110px_110px_120px] items-center gap-4 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-3.5">
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
        </div>

        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="grid grid-cols-[56px_minmax(180px,1.4fr)_minmax(150px,1fr)_100px_110px_110px_120px] items-center gap-4 border-b border-[#eef1f7] px-5 py-4 last:border-b-0"
          >
            <Skeleton className="size-11 rounded-xl bg-[#f0eef8]" />
            <Skeleton className="h-4 w-3/4 max-w-[220px] bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-14 bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-14 bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-16 bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {[0, 1, 2].map((card) => (
          <Card
            key={card}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="size-12 shrink-0 rounded-xl bg-[#f0eef8]" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-36 bg-[#edf0f7]" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-[#fbfcff] p-3">
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function SalesErrorState({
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
          Could not load your sales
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

function SalesEmptyState() {
  return (
    <Card className="border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[330px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
          <TrendingUp
            aria-hidden="true"
            className="size-6"
            strokeWidth={1.8}
          />
        </span>
        <h2 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
          No sales yet
        </h2>
        <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
          When a buyer purchases one of your approved products, the paid sale
          will appear here with the 10% platform commission and your 90% net
          earning.
        </p>
        <Button
          render={<Link href="/dashboard/seller/products/add" />}
          nativeButton={false}
          className="mt-5 h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9]"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Product
        </Button>
      </CardContent>
    </Card>
  )
}

export function SellerSalesList() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const sellerEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [sales, setSales] = useState<SellerSale[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !sellerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadSales() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/seller/sales?email=${encodeURIComponent(sellerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load your sales (${response.status}).`,
          )
        }

        if (!Array.isArray(payload)) {
          throw new Error("The server returned an unexpected sales response.")
        }

        if (!active) return
        setSales(payload as SellerSale[])
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setSales([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your sales. Please try again.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadSales()

    return () => {
      active = false
      controller.abort()
    }
  }, [sellerEmail, isSessionPending, reloadKey])

  if (isSessionPending) {
    return <SellerSalesSkeleton />
  }

  if (!sellerEmail) {
    return (
      <SalesErrorState
        message="We could not determine your seller email. Please log in again."
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  if (isLoading) {
    return <SellerSalesSkeleton />
  }

  if (error) {
    return (
      <SalesErrorState
        message={error}
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  if (sales.length === 0) {
    return <SalesEmptyState />
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-[#e8ebf5] bg-white shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] xl:block">
        <Table aria-label="Your sales" className="min-w-[920px]">
          <TableHeader>
            <TableRow className="border-b border-[#eef1f7] bg-[#fbfcff] hover:bg-[#fbfcff]">
              <TableHead className="h-11 w-[72px] pl-5 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Product
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Buyer
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Amount
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Commission (10%)
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Your earning
              </TableHead>
              <TableHead className="h-11 pr-5 pl-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Date
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((sale) => (
              <TableRow
                key={String(sale._id)}
                className="border-b border-[#eef1f7] hover:bg-[#fbfaff]"
              >
                <TableCell className="py-3.5 pr-2 pl-5">
                  <SaleThumbnail
                    image={sale.productImage}
                    title={sale.productTitle}
                  />
                </TableCell>
                <TableCell className="max-w-[260px] py-3.5 px-3 whitespace-normal">
                  {sale.productId ? (
                    <Link
                      href={`/products/${encodeURIComponent(sale.productId)}`}
                      title={sale.productTitle}
                      className="line-clamp-2 text-[13px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638] hover:text-[#5b3df2]"
                    >
                      {sale.productTitle || "Untitled product"}
                    </Link>
                  ) : (
                    <p
                      title={sale.productTitle}
                      className="line-clamp-2 text-[13px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638]"
                    >
                      {sale.productTitle || "Untitled product"}
                    </p>
                  )}
                </TableCell>
                <TableCell className="max-w-[220px] py-3.5 px-3">
                  <span
                    title={sale.buyerEmail}
                    className="block truncate text-[12.5px] text-[#475467]"
                  >
                    {sale.buyerEmail || "—"}
                  </span>
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[13px] font-semibold tabular-nums text-[#1c2638]">
                  {formatCurrency(sale.amount)}
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[13px] tabular-nums text-[#b54708]">
                  -{formatCurrency(sale.commission)}
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[13px] font-bold tabular-nums text-emerald-700">
                  {formatCurrency(sale.sellerEarning)}
                </TableCell>
                <TableCell className="py-3.5 pr-5 pl-3 text-[12.5px] text-[#667187]">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-3.5 text-[#98a2b3]"
                    />
                    {formatDate(sale.createdAt)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {sales.map((sale) => (
          <Card
            key={String(sale._id)}
            className="border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.45)] ring-0"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <SaleThumbnail
                  image={sale.productImage}
                  title={sale.productTitle}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    {sale.productId ? (
                      <Link
                        href={`/products/${encodeURIComponent(sale.productId)}`}
                        className="line-clamp-2 text-[13.5px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638] hover:text-[#5b3df2]"
                      >
                        {sale.productTitle || "Untitled product"}
                      </Link>
                    ) : (
                      <h2 className="line-clamp-2 text-[13.5px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638]">
                        {sale.productTitle || "Untitled product"}
                      </h2>
                    )}
                    <Badge
                      variant="outline"
                      className="h-6 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-700 capitalize"
                    >
                      {sale.status || "paid"}
                    </Badge>
                  </div>
                  <p
                    title={sale.buyerEmail}
                    className="mt-1.5 truncate text-[12px] text-[#667187]"
                  >
                    {sale.buyerEmail || "—"}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] p-3">
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Amount
                  </dt>
                  <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#1c2638]">
                    {formatCurrency(sale.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Commission
                  </dt>
                  <dd className="mt-1 text-[13px] tabular-nums text-[#b54708]">
                    -{formatCurrency(sale.commission)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Your earning
                  </dt>
                  <dd className="mt-1 text-[13px] font-bold tabular-nums text-emerald-700">
                    {formatCurrency(sale.sellerEarning)}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 flex items-center gap-1.5 text-[12px] text-[#667187]">
                <CalendarDays
                  aria-hidden="true"
                  className="size-3.5 text-[#98a2b3]"
                />
                {formatDate(sale.createdAt)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
