"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from "lucide-react"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

const PAGE_SIZE = 10

type PaymentStatusFilter = "all" | "paid" | "pending" | "failed" | "refunded"

type AdminPayment = {
  _id: string
  orderId?: string
  productId?: string
  productTitle?: string
  buyerEmail?: string
  sellerEmail?: string
  amount?: number | string
  commission?: number | string
  sellerEarning?: number | string
  status?: string
  stripeSessionId?: string
  createdAt?: string
}

type PaymentsResponse = {
  payments?: AdminPayment[]
  total?: number
  page?: number
  limit?: number
  totalPages?: number
}

const PAYMENT_STATUS_OPTIONS: readonly {
  label: string
  value: PaymentStatusFilter
}[] = [
  { label: "All statuses", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
]

const fieldClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 md:text-sm"

const selectTriggerClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 data-placeholder:text-[#9aa3b5]"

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

function normalizeStatusFilter(value: string | null) {
  return (
    PAYMENT_STATUS_OPTIONS.find((option) => option.value === value)?.value ??
    "all"
  )
}

function PaymentStatusBadge({ status }: { status?: string }) {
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

function PaymentProductIcon() {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#e8ebf5] bg-[#f7f5ff] text-[#5b3df2]">
      <CreditCard
        aria-hidden="true"
        className="size-[18px]"
        strokeWidth={1.9}
      />
    </span>
  )
}

function PaymentsSkeleton() {
  return (
    <div role="status" aria-label="Loading payments">
      <span className="sr-only">Loading payments…</span>

      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0 xl:block">
        <div className="flex items-center gap-5 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-20 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
        </div>
        <div className="divide-y divide-[#eef1f7]">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-5 px-5 py-4">
              <Skeleton className="size-11 shrink-0 rounded-xl bg-[#f0eef8]" />
              <Skeleton className="h-4 w-28 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-16 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-14 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
              <Skeleton className="h-6 w-14 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-16 bg-[#edf0f7]" />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {[0, 1].map((card) => (
          <Card
            key={card}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="size-11 shrink-0 rounded-xl bg-[#f0eef8]" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-40 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-36 bg-[#edf0f7]" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] p-3">
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
                <Skeleton className="h-4 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
              </div>
              <Skeleton className="mt-4 h-3 w-44 bg-[#edf0f7]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function PaymentsErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Could not load payments
        </h2>
        <p role="alert" className="mt-1.5 max-w-md text-[13px] leading-5 text-red-700">
          {message}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-5 h-9 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
        >
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Try again
        </Button>
      </CardContent>
    </Card>
  )
}

function PaymentsEmptyState({
  hasActiveFilters,
  onClearFilters,
}: {
  hasActiveFilters: boolean
  onClearFilters: () => void
}) {
  return (
    <Card className="border border-dashed border-[#dcd5fb] bg-white/75 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
          <CreditCard
            aria-hidden="true"
            className="size-6"
            strokeWidth={1.8}
          />
        </span>
        <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
          {hasActiveFilters
            ? "No payments match your search"
            : "No payments yet"}
        </h2>
        <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
          {hasActiveFilters
            ? "Try a different buyer email, seller email, Stripe session ID, or status filter."
            : "Payment records will appear here after buyers complete checkout."}
        </p>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="mt-5 h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Clear search and filters
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

function PaymentProductTitle({
  title,
  className,
}: {
  title?: string
  className?: string
}) {
  const productTitle = title?.trim() || "Untitled product"

  return (
    <p
      title={productTitle}
      className={cn(
        "truncate font-bold tracking-[-0.01em] text-[#1c2638]",
        className,
      )}
    >
      {productTitle}
    </p>
  )
}

export function AdminPaymentsTable() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] =
    useState<PaymentStatusFilter>("all")
  const [page, setPage] = useState(1)

  const [payments, setPayments] = useState<AdminPayment[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const normalizedSearch = searchInput.trim()
    if (normalizedSearch === search) return

    const timer = window.setTimeout(() => {
      setSearch(normalizedSearch)
      setPage(1)
    }, 350)

    return () => window.clearTimeout(timer)
  }, [searchInput, search])

  useEffect(() => {
    if (isSessionPending || !adminEmail) return

    const controller = new AbortController()
    let active = true

    async function loadPayments() {
      setIsLoading(true)
      setError("")

      try {
        const params = new URLSearchParams({
          email: adminEmail,
          status: statusFilter,
          page: String(page),
          limit: String(PAGE_SIZE),
        })
        if (search) {
          params.set("search", search)
        }

        const response = await apiFetch(
          `${API_BASE_URL}/api/admin/payments?${params.toString()}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = (await response.json().catch(() => null)) as
          | (PaymentsResponse & { message?: string })
          | null

        if (!response.ok) {
          throw new Error(payload?.message || "Failed to load payments.")
        }

        if (!payload || !Array.isArray(payload.payments)) {
          throw new Error(
            "The server returned an unexpected payments response.",
          )
        }

        if (!active) return

        setPayments(payload.payments)
        setTotal(
          Number.isFinite(Number(payload.total)) ? Number(payload.total) : 0,
        )
        setTotalPages(
          Number.isFinite(Number(payload.totalPages))
            ? Math.max(0, Number(payload.totalPages))
            : 0,
        )
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setPayments([])
        setTotal(0)
        setTotalPages(0)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load payments. Please try again.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadPayments()

    return () => {
      active = false
      controller.abort()
    }
  }, [adminEmail, isSessionPending, page, reloadKey, search, statusFilter])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  function handleStatusChange(value: string | null) {
    setStatusFilter(normalizeStatusFilter(value))
    setPage(1)
  }

  function clearSearch() {
    setSearchInput("")
    setSearch("")
    setPage(1)
  }

  function clearFilters() {
    setSearchInput("")
    setSearch("")
    setStatusFilter("all")
    setPage(1)
  }

  const showLoading =
    isSessionPending || (Boolean(adminEmail) && isLoading)
  const hasActiveFilters = Boolean(search || statusFilter !== "all")
  const showingStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const showingEnd = Math.min(page * PAGE_SIZE, total)
  const safeTotalPages = Math.max(totalPages, 1)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7d8799]"
              strokeWidth={2}
            />
            <label htmlFor="admin-payments-search" className="sr-only">
              Search payments
            </label>
            <Input
              id="admin-payments-search"
              name="search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search buyer, seller, or Stripe session..."
              autoComplete="off"
              className={cn(
                fieldClassName,
                "pr-10 pl-10 [&::-webkit-search-cancel-button]:appearance-none",
              )}
            />
            {searchInput ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clearSearch}
                className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-[#7d8799] transition-colors outline-none hover:bg-[#f1f3f9] hover:text-[#1c2638] focus-visible:ring-2 focus-visible:ring-[#5b3df2]/35"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ) : null}
          </div>
          <Button
            type="submit"
            className="h-11 shrink-0 gap-1.5 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9]"
          >
            <Search aria-hidden="true" className="size-4" />
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            items={PAYMENT_STATUS_OPTIONS}
            value={statusFilter}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger
              id="admin-payments-status"
              aria-label="Filter payments by status"
              className={cn(selectTriggerClassName, "sm:w-[170px]")}
            >
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="rounded-lg py-2 text-[13px] text-[#1c2638] focus:bg-[#f1eeff] focus:text-[#5b3df2]"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={showLoading}
            onClick={() => setReloadKey((current) => current + 1)}
            className="h-11 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
          >
            <RefreshCw
              aria-hidden="true"
              className={cn("size-3.5", isLoading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
      </div>

      {showLoading ? (
        <PaymentsSkeleton />
      ) : error ? (
        <PaymentsErrorState
          message={error}
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : !adminEmail ? (
        <PaymentsErrorState
          message="We could not determine your admin email. Please log in again."
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : payments.length === 0 ? (
        <PaymentsEmptyState
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.38)] ring-0 xl:block">
            <div className="overflow-x-auto">
              <Table
                aria-label="Marketplace payments"
                className="min-w-[1040px]"
              >
                <TableHeader>
                  <TableRow className="border-b border-[#eef1f7] bg-[#fbfcff] hover:bg-[#fbfcff]">
                    <TableHead className="h-11 pr-3 pl-5 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Product
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Buyer email
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Seller email
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Amount
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Commission
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Seller earning
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Stripe session
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Status
                    </TableHead>
                    <TableHead className="h-11 pr-5 pl-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow
                      key={String(payment._id)}
                      className="border-b border-[#eef1f7] last:border-b-0 hover:bg-[#fbfaff]"
                    >
                      <TableCell className="py-3.5 pr-3 pl-5">
                        <div className="flex items-center gap-3">
                          <PaymentProductIcon />
                          <div className="min-w-0">
                            <PaymentProductTitle
                              title={payment.productTitle}
                              className="max-w-[170px] text-[13px]"
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <span
                          title={payment.buyerEmail}
                          className="block max-w-[140px] truncate text-[12.5px] text-[#475467]"
                        >
                          {payment.buyerEmail || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <span
                          title={payment.sellerEmail}
                          className="block max-w-[140px] truncate text-[12.5px] text-[#475467]"
                        >
                          {payment.sellerEmail || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-[13px] font-semibold whitespace-nowrap tabular-nums text-[#1c2638]">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-[12.5px] whitespace-nowrap tabular-nums text-[#b54708]">
                        {formatCurrency(payment.commission)}
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-[13px] font-semibold whitespace-nowrap tabular-nums text-emerald-700">
                        {formatCurrency(payment.sellerEarning)}
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <span
                          title={payment.stripeSessionId}
                          className="block max-w-[120px] truncate font-mono text-[11.5px] text-[#475467]"
                        >
                          {payment.stripeSessionId || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <PaymentStatusBadge status={payment.status} />
                      </TableCell>
                      <TableCell className="py-3.5 pr-5 pl-3 text-[12.5px] text-[#667187]">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <CalendarDays
                            aria-hidden="true"
                            className="size-3.5 text-[#98a2b3]"
                          />
                          {formatDate(payment.createdAt)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div className="grid gap-3 md:grid-cols-2 xl:hidden">
            {payments.map((payment) => (
              <Card
                key={String(payment._id)}
                className="border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.45)] ring-0"
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <PaymentProductIcon />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <PaymentProductTitle
                          title={payment.productTitle}
                          className="max-w-[180px] text-[13.5px]"
                        />
                        <PaymentStatusBadge status={payment.status} />
                      </div>
                      <p
                        title={payment.buyerEmail}
                        className="mt-1.5 truncate text-[12px] text-[#667187]"
                      >
                        <span className="font-semibold text-[#475467]">
                          Buyer:
                        </span>{" "}
                        {payment.buyerEmail || "—"}
                      </p>
                      <p
                        title={payment.sellerEmail}
                        className="mt-0.5 truncate text-[12px] text-[#667187]"
                      >
                        <span className="font-semibold text-[#475467]">
                          Seller:
                        </span>{" "}
                        {payment.sellerEmail || "—"}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] p-3">
                    <div>
                      <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                        Amount
                      </dt>
                      <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#1c2638]">
                        {formatCurrency(payment.amount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                        Commission
                      </dt>
                      <dd className="mt-1 text-[13px] tabular-nums text-[#b54708]">
                        {formatCurrency(payment.commission)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                        Earning
                      </dt>
                      <dd className="mt-1 text-[13px] font-semibold tabular-nums text-emerald-700">
                        {formatCurrency(payment.sellerEarning)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p
                      title={payment.stripeSessionId}
                      className="max-w-full truncate font-mono text-[11px] text-[#667187]"
                    >
                      <span className="font-sans font-semibold text-[#475467]">
                        Stripe:
                      </span>{" "}
                      {payment.stripeSessionId || "—"}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-[11.5px] text-[#98a2b3]">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-3.5"
                      />
                      {formatDate(payment.createdAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <nav
            aria-label="Payments pagination"
            className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#e8ebf5] bg-white px-4 py-3 shadow-[0_14px_32px_-28px_rgba(15,23,42,0.4)] sm:flex-row sm:px-5"
          >
            <p className="text-[12px] font-medium text-[#667187]">
              Showing{" "}
              <span className="font-bold text-[#1c2638] tabular-nums">
                {formatCount(showingStart)}–{formatCount(showingEnd)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-[#1c2638] tabular-nums">
                {formatCount(total)}
              </span>{" "}
              {total === 1 ? "payment" : "payments"}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="text-[12px] font-medium text-[#667187]">
                Page{" "}
                <span className="font-bold text-[#1c2638] tabular-nums">
                  {page}
                </span>{" "}
                of{" "}
                <span className="font-bold text-[#1c2638] tabular-nums">
                  {safeTotalPages}
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={isLoading || page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="h-9 gap-1 rounded-xl border-[#dfe4ef] bg-white px-3 text-[12.5px] font-semibold text-[#344054] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isLoading || page >= safeTotalPages}
                onClick={() =>
                  setPage((current) => Math.min(safeTotalPages, current + 1))
                }
                className="h-9 gap-1 rounded-xl border-[#dfe4ef] bg-white px-3 text-[12.5px] font-semibold text-[#344054] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
              >
                Next
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </nav>
        </>
      )}
    </div>
  )
}
