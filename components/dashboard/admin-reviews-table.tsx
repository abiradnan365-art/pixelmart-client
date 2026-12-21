"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { StarRating } from "@/components/star-rating"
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

type RatingFilter = "all" | "1" | "2" | "3" | "4" | "5"

type AdminReview = {
  _id: string
  productId?: string
  productTitle?: string
  buyerName?: string
  buyerEmail?: string
  rating?: number | string
  comment?: string
  createdAt?: string
}

type ReviewsResponse = {
  reviews?: AdminReview[]
  total?: number
  page?: number
  limit?: number
  totalPages?: number
  message?: string
}

type DeleteReviewResponse = {
  message?: string
  id?: string
  productId?: string
  productRating?: number
  productReviewCount?: number
}

type ActionFeedback = {
  type: "success" | "error"
  message: string
}

const RATING_OPTIONS: readonly {
  label: string
  value: RatingFilter
}[] = [
  { label: "All ratings", value: "all" },
  { label: "5 stars", value: "5" },
  { label: "4 stars", value: "4" },
  { label: "3 stars", value: "3" },
  { label: "2 stars", value: "2" },
  { label: "1 star", value: "1" },
]

const fieldClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 md:text-sm"

const selectTriggerClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 data-placeholder:text-[#9aa3b5]"

const countFormatter = new Intl.NumberFormat("en-US")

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

function normalizeRatingFilter(value: string | null): RatingFilter {
  return (
    RATING_OPTIONS.find((option) => option.value === value)?.value ?? "all"
  )
}

function getRatingValue(rating?: number | string) {
  const value = Number(rating)
  if (!Number.isFinite(value)) return 0
  return Math.min(5, Math.max(0, value))
}

function getProductTitle(review: AdminReview) {
  return review.productTitle?.trim() || "Untitled product"
}

function getBuyerLabel(review: AdminReview) {
  return review.buyerName?.trim() || review.buyerEmail?.trim() || "Unknown buyer"
}

function ReviewsSkeleton() {
  return (
    <div role="status" aria-label="Loading reviews">
      <span className="sr-only">Loading reviews…</span>

      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0 xl:block">
        <div className="flex items-center gap-8 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-4">
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-20 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="ml-auto h-2.5 w-16 bg-[#edf0f7]" />
        </div>
        <div className="divide-y divide-[#eef1f7]">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="h-3.5 w-40 bg-[#edf0f7]" />
              <div className="w-40 space-y-2">
                <Skeleton className="h-3.5 w-28 bg-[#edf0f7]" />
                <Skeleton className="h-2.5 w-36 bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-4 w-24 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-52 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
              <Skeleton className="ml-auto h-8 w-20 rounded-lg bg-[#edf0f7]" />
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
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-44 bg-[#edf0f7]" />
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-3 w-32 bg-[#edf0f7]" />
                  <Skeleton className="h-4 w-24 bg-[#edf0f7]" />
                </div>
                <Skeleton className="h-3 w-full bg-[#edf0f7]" />
                <Skeleton className="h-3 w-4/5 bg-[#edf0f7]" />
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#eef1f7] pt-3">
                <Skeleton className="h-3 w-24 bg-[#edf0f7]" />
                <Skeleton className="h-8 w-20 rounded-lg bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ReviewsErrorState({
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
          Could not load reviews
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

function ReviewsEmptyState({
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
          <MessageSquareText
            aria-hidden="true"
            className="size-6"
            strokeWidth={1.8}
          />
        </span>
        <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
          {hasActiveFilters ? "No reviews match your filters" : "No reviews yet"}
        </h2>
        <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
          {hasActiveFilters
            ? "Try a different product title, buyer, comment, or rating filter."
            : "Buyer reviews will appear here once customers rate their purchases."}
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

function RatingDisplay({ rating }: { rating?: number | string }) {
  const ratingValue = getRatingValue(rating)

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 whitespace-nowrap">
      <StarRating value={ratingValue} size="sm" />
      <span className="text-[11.5px] font-semibold text-[#667187] tabular-nums">
        {ratingValue.toFixed(1)}/5
      </span>
    </span>
  )
}

function DeleteReviewModal({
  review,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  review: AdminReview
  isSubmitting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const productTitle = getProductTitle(review)
  const buyerLabel = getBuyerLabel(review)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isSubmitting, onCancel])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/45 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSubmitting) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-review-delete-title"
        className="w-full max-w-md rounded-2xl border border-[#e3e7f1] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
            <Trash2 aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2
              id="admin-review-delete-title"
              className="text-[17px] font-bold tracking-[-0.02em] text-[#101828]"
            >
              Delete review?
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#667187]">
              The review by &ldquo;{buyerLabel}&rdquo; for &ldquo;{productTitle}
              &rdquo; will be permanently deleted. The product&apos;s average
              rating and review count will be recalculated.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
            className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="h-10 gap-2 rounded-xl bg-red-600 px-4 text-[13px] font-bold text-white hover:bg-red-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Deleting…
              </>
            ) : (
              "Confirm Delete"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function AdminReviewsTable() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all")
  const [page, setPage] = useState(1)

  const [reviewsList, setReviewsList] = useState<AdminReview[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const [feedback, setFeedback] = useState<ActionFeedback | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminReview | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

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

    async function loadReviews() {
      setIsLoading(true)
      setError("")

      try {
        const params = new URLSearchParams({
          email: adminEmail,
          rating: ratingFilter,
          page: String(page),
          limit: String(PAGE_SIZE),
        })
        if (search) {
          params.set("search", search)
        }

        const response = await fetch(
          `${API_BASE_URL}/api/admin/reviews?${params.toString()}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = (await response.json().catch(() => null)) as
          | ReviewsResponse
          | null

        if (!response.ok) {
          throw new Error(payload?.message || "Failed to load reviews.")
        }

        if (!payload || !Array.isArray(payload.reviews)) {
          throw new Error("The server returned an unexpected reviews response.")
        }

        if (!active) return

        const nextTotal = Number.isFinite(Number(payload.total))
          ? Number(payload.total)
          : payload.reviews.length
        const nextTotalPages = Number.isFinite(Number(payload.totalPages))
          ? Math.max(0, Number(payload.totalPages))
          : 0

        if (
          payload.reviews.length === 0 &&
          page > 1 &&
          page > Math.max(nextTotalPages, 1)
        ) {
          setPage(Math.max(nextTotalPages, 1))
          return
        }

        setReviewsList(payload.reviews)
        setTotal(nextTotal)
        setTotalPages(nextTotalPages)
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setReviewsList([])
        setTotal(0)
        setTotalPages(0)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load reviews. Please try again.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadReviews()

    return () => {
      active = false
      controller.abort()
    }
  }, [adminEmail, isSessionPending, page, ratingFilter, reloadKey, search])

  function openDeleteModal(review: AdminReview) {
    if (isDeleting) return
    setFeedback(null)
    setPendingDelete(review)
  }

  async function handleConfirmDelete() {
    if (!pendingDelete || !adminEmail || isDeleting) return

    const review = pendingDelete
    setIsDeleting(true)
    setFeedback(null)

    try {
      const params = new URLSearchParams({ email: adminEmail })
      const response = await fetch(
        `${API_BASE_URL}/api/admin/reviews/${encodeURIComponent(
          review._id,
        )}?${params.toString()}`,
        { method: "DELETE" },
      )
      const payload = (await response
        .json()
        .catch(() => null)) as DeleteReviewResponse | null

      if (!response.ok) {
        throw new Error(payload?.message || "Failed to delete review.")
      }

      const productTitle = getProductTitle(review)
      const productRating = Number(payload?.productRating ?? 0)
      const productReviewCount = Number(payload?.productReviewCount ?? 0)
      const safeRating = Number.isFinite(productRating) ? productRating : 0
      const safeCount =
        Number.isFinite(productReviewCount) && productReviewCount > 0
          ? productReviewCount
          : 0
      const ratingSummary =
        safeCount > 0
          ? `Its rating is now ${safeRating.toFixed(1)}/5 from ${safeCount} ${
              safeCount === 1 ? "review" : "reviews"
            }.`
          : "It has no reviews remaining."

      setPendingDelete(null)
      setFeedback({
        type: "success",
        message: `Review for "${productTitle}" was deleted. ${ratingSummary}`,
      })
      setReloadKey((current) => current + 1)
    } catch (deleteError) {
      setPendingDelete(null)
      setFeedback({
        type: "error",
        message:
          deleteError instanceof Error
            ? deleteError.message
            : "Failed to delete review.",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  function handleRatingFilterChange(value: string | null) {
    setRatingFilter(normalizeRatingFilter(value))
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
    setRatingFilter("all")
    setPage(1)
  }

  const showLoading = isSessionPending || (Boolean(adminEmail) && isLoading)
  const hasActiveFilters = Boolean(search || ratingFilter !== "all")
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
            <label htmlFor="admin-reviews-search" className="sr-only">
              Search reviews
            </label>
            <Input
              id="admin-reviews-search"
              name="search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search product, buyer, or comment..."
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
            items={RATING_OPTIONS}
            value={ratingFilter}
            onValueChange={handleRatingFilterChange}
          >
            <SelectTrigger
              id="admin-reviews-rating"
              aria-label="Filter reviews by rating"
              className={cn(selectTriggerClassName, "sm:w-[170px]")}
            >
              <SelectValue placeholder="All ratings" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
              {RATING_OPTIONS.map((option) => (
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

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-medium",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800",
          )}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
            className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      ) : null}

      {showLoading ? (
        <ReviewsSkeleton />
      ) : error ? (
        <ReviewsErrorState
          message={error}
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : !adminEmail ? (
        <ReviewsErrorState
          message="We could not determine your admin email. Please log in again."
          onRetry={() => setReloadKey((current) => current + 1)}
        />
      ) : reviewsList.length === 0 ? (
        <ReviewsEmptyState
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.38)] ring-0 xl:block">
            <div className="overflow-x-auto">
              <Table aria-label="Marketplace reviews" className="min-w-[900px]">
                <TableHeader>
                  <TableRow className="border-b border-[#eef1f7] bg-[#fbfcff] hover:bg-[#fbfcff]">
                    <TableHead className="h-11 pr-3 pl-5 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Product
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Buyer
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Rating
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Comment
                    </TableHead>
                    <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Date
                    </TableHead>
                    <TableHead className="h-11 pr-5 pl-3 text-right text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviewsList.map((review) => (
                    <TableRow
                      key={review._id}
                      className="border-b border-[#eef1f7] last:border-b-0 hover:bg-[#fbfaff]"
                    >
                      <TableCell className="py-3.5 pr-3 pl-5">
                        <p
                          title={review.productTitle}
                          className="max-w-[200px] truncate text-[13px] font-bold tracking-[-0.01em] text-[#1c2638]"
                        >
                          {getProductTitle(review)}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <p
                          title={review.buyerName}
                          className="max-w-[170px] truncate text-[12.5px] font-semibold text-[#344054]"
                        >
                          {review.buyerName?.trim() || "Unknown buyer"}
                        </p>
                        <p
                          title={review.buyerEmail}
                          className="mt-0.5 max-w-[200px] truncate text-[11.5px] text-[#667187]"
                        >
                          {review.buyerEmail?.trim() || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <RatingDisplay rating={review.rating} />
                      </TableCell>
                      <TableCell className="px-3 py-3.5">
                        <p
                          title={review.comment}
                          className="max-w-[280px] truncate text-[12.5px] leading-5 text-[#475467]"
                        >
                          {review.comment?.trim() || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-[12.5px] text-[#667187]">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <CalendarDays
                            aria-hidden="true"
                            className="size-3.5 text-[#98a2b3]"
                          />
                          {formatDate(review.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell className="py-3.5 pr-5 pl-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isDeleting}
                          onClick={() => openDeleteModal(review)}
                          className="h-8 gap-1.5 rounded-lg border-red-200 bg-red-50/70 px-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 disabled:opacity-45"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div className="grid gap-3 md:grid-cols-2 xl:hidden">
            {reviewsList.map((review) => (
              <Card
                key={review._id}
                className="border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.45)] ring-0"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        title={review.productTitle}
                        className="truncate text-[13.5px] font-bold tracking-[-0.01em] text-[#1c2638]"
                      >
                        {getProductTitle(review)}
                      </p>
                      <p
                        title={review.buyerName}
                        className="mt-0.5 truncate text-[12px] font-semibold text-[#475467]"
                      >
                        {review.buyerName?.trim() || "Unknown buyer"}
                      </p>
                      <p
                        title={review.buyerEmail}
                        className="truncate text-[11.5px] text-[#667187]"
                      >
                        {review.buyerEmail?.trim() || "—"}
                      </p>
                    </div>
                    <Star
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 fill-[#f59e0b] text-[#f59e0b]"
                    />
                  </div>

                  <div className="mt-3">
                    <RatingDisplay rating={review.rating} />
                  </div>

                  <p className="mt-2.5 line-clamp-3 text-[12.5px] leading-5 text-[#475467]">
                    {review.comment?.trim() || "No comment provided."}
                  </p>

                  <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#eef1f7] pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#98a2b3]">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-3.5"
                      />
                      {formatDate(review.createdAt)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isDeleting}
                      onClick={() => openDeleteModal(review)}
                      className="h-9 gap-1.5 rounded-xl border-red-200 bg-red-50/70 px-3 text-[12.5px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 disabled:opacity-45"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <nav
            aria-label="Reviews pagination"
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
              {total === 1 ? "review" : "reviews"}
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
                  setPage((current) =>
                    Math.min(safeTotalPages, current + 1),
                  )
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

      {pendingDelete ? (
        <DeleteReviewModal
          review={pendingDelete}
          isSubmitting={isDeleting}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      ) : null}
    </div>
  )
}
