"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Star,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { StarRating } from "@/components/star-rating"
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

type BuyerReview = {
  _id: string
  productId?: string
  productTitle?: string
  rating?: number | string
  comment?: string
  createdAt?: string
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}

function BuyerReviewsSkeleton() {
  return (
    <div role="status" aria-label="Loading your reviews" className="space-y-3">
      <span className="sr-only">Loading your reviews…</span>

      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0 md:block">
        <div className="grid grid-cols-[minmax(180px,1.2fr)_120px_minmax(200px,2fr)_120px] items-center gap-4 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-3.5">
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
        </div>
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="grid grid-cols-[minmax(180px,1.2fr)_120px_minmax(200px,2fr)_120px] items-center gap-4 border-b border-[#eef1f7] px-5 py-4 last:border-b-0"
          >
            <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
            <Skeleton className="h-4 w-20 bg-[#edf0f7]" />
            <Skeleton className="h-4 w-full bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
          </div>
        ))}
      </Card>

      <div className="space-y-3 md:hidden">
        {[0, 1, 2].map((card) => (
          <Card
            key={card}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="space-y-3 p-4">
              <Skeleton className="h-4 w-2/3 bg-[#edf0f7]" />
              <Skeleton className="h-4 w-24 bg-[#edf0f7]" />
              <Skeleton className="h-3.5 w-full bg-[#edf0f7]" />
              <Skeleton className="h-3 w-24 bg-[#edf0f7]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function BuyerReviewsList() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const buyerEmail = session?.user?.email?.trim().toLowerCase() || ""

  const [reviews, setReviews] = useState<BuyerReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (isSessionPending || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadReviews() {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/reviews/mine?email=${encodeURIComponent(buyerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load your reviews (${response.status}).`,
          )
        }

        if (!Array.isArray(payload)) {
          throw new Error("The server returned an unexpected reviews response.")
        }

        if (!active) return
        setReviews(payload as BuyerReview[])
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setReviews([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Something went wrong while loading your reviews.",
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
  }, [buyerEmail, isSessionPending, reloadKey])

  if (isSessionPending || (Boolean(buyerEmail) && isLoading)) {
    return <BuyerReviewsSkeleton />
  }

  if (!buyerEmail || error) {
    return (
      <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
            <AlertCircle aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[17px] font-bold text-[#1c2638]">
            Could not load reviews
          </h2>
          <p role="alert" className="mt-1.5 max-w-md text-[13px] text-red-700">
            {error ||
              "We could not determine your buyer email. Please log in again."}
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

  if (reviews.length === 0) {
    return (
      <Card className="border border-dashed border-[#dcd5fb] bg-white/75 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
            <Star aria-hidden="true" className="size-6" strokeWidth={1.8} />
          </span>
          <h2 className="mt-5 text-[18px] font-bold tracking-[-0.02em] text-[#1c2638]">
            No reviews yet
          </h2>
          <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
            Reviews you leave on products you have purchased will appear here.
            Open a purchased product to share your experience.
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
        <Table aria-label="Your reviews">
          <TableHeader className="bg-[#f8f9fd]">
            <TableRow className="border-[#eef1f7] hover:bg-transparent">
              <TableHead className="px-5 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Product
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Rating
              </TableHead>
              <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Comment
              </TableHead>
              <TableHead className="px-5 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                Date
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => (
              <TableRow
                key={String(review._id)}
                className="border-[#eef1f7] hover:bg-[#fafbff]"
              >
                <TableCell className="max-w-[280px] px-5 py-3.5">
                  {review.productId ? (
                    <Link
                      href={`/products/${encodeURIComponent(review.productId)}`}
                      className="line-clamp-2 text-[13.5px] leading-5 font-bold text-[#101828] hover:text-[#5b3df2]"
                    >
                      {review.productTitle || "Untitled product"}
                    </Link>
                  ) : (
                    <span className="text-[13.5px] font-bold text-[#101828]">
                      {review.productTitle || "Untitled product"}
                    </span>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <StarRating value={Number(review.rating ?? 0)} size="sm" />
                </TableCell>
                <TableCell className="max-w-[360px] px-4 py-3.5">
                  <p className="line-clamp-3 text-[13px] leading-5 whitespace-pre-line text-[#475467]">
                    {review.comment || "—"}
                  </p>
                </TableCell>
                <TableCell className="px-5 py-3.5 text-[12.5px] whitespace-nowrap text-[#667187]">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-3.5 text-[#98a2b3]"
                    />
                    {formatDate(review.createdAt)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="space-y-3 md:hidden">
        {reviews.map((review) => (
          <Card
            key={String(review._id)}
            className="border border-[#e8ebf5] bg-white py-0 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.35)] ring-0"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                {review.productId ? (
                  <Link
                    href={`/products/${encodeURIComponent(review.productId)}`}
                    className="line-clamp-2 text-[14px] leading-5 font-bold text-[#101828] hover:text-[#5b3df2]"
                  >
                    {review.productTitle || "Untitled product"}
                  </Link>
                ) : (
                  <p className="text-[14px] font-bold text-[#101828]">
                    {review.productTitle || "Untitled product"}
                  </p>
                )}
                <StarRating
                  value={Number(review.rating ?? 0)}
                  size="sm"
                  className="shrink-0"
                />
              </div>
              <p className="text-[13px] leading-6 whitespace-pre-line text-[#475467]">
                {review.comment || "—"}
              </p>
              <div className="flex items-center justify-between border-t border-[#eef1f7] pt-3 text-[12px] text-[#667187]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-3.5 text-[#98a2b3]"
                  />
                  {formatDate(review.createdAt)}
                </span>
                {review.productId ? (
                  <Link
                    href={`/products/${encodeURIComponent(review.productId)}`}
                    className="font-semibold text-[#5b3df2] hover:text-[#4f32e9]"
                  >
                    View product →
                  </Link>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
