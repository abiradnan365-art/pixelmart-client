"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
  MessageSquare,
  RefreshCw,
  Send,
  Star,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { cn } from "@/lib/utils"
import { StarRating } from "@/components/star-rating"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

export type ProductReview = {
  _id?: string
  productId?: string
  productTitle?: string
  buyerName?: string
  rating?: number | string
  comment?: string
  createdAt?: string
}

export type ProductReviewsProps = {
  productId: string
  productTitle: string
  rating: number
  reviewCount: number
  sessionPending: boolean
  isGuest: boolean
  isBuyer: boolean
  isRestrictedRole: boolean
  role: "buyer" | "seller" | "admin"
  buyerEmail: string
  hasPurchased: boolean
  isCheckingPurchase: boolean
  onRatingUpdate: (rating: number, reviewCount: number) => void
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

function getReviewerInitials(name?: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "B"
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function ReviewsListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product reviews"
      className="grid gap-4 md:grid-cols-2"
    >
      <span className="sr-only">Loading product reviews…</span>
      {[0, 1].map((card) => (
        <Card
          key={card}
          className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
        >
          <CardContent className="space-y-3.5 p-5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full bg-[#f0eef8]" />
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-24 bg-[#edf0f7]" />
              </div>
            </div>
            <Skeleton className="h-3.5 w-full bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-4/5 bg-[#edf0f7]" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function ProductReviews({
  productId,
  productTitle,
  rating,
  reviewCount,
  sessionPending,
  isGuest,
  isBuyer,
  isRestrictedRole,
  role,
  buyerEmail,
  hasPurchased,
  isCheckingPurchase,
  onRatingUpdate,
}: ProductReviewsProps) {
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [isLoadingReviews, setIsLoadingReviews] = useState(true)
  const [reviewsError, setReviewsError] = useState("")
  const [reviewsReloadKey, setReviewsReloadKey] = useState(0)

  const [myReview, setMyReview] = useState<ProductReview | null>(null)
  const [isLoadingMyReview, setIsLoadingMyReview] = useState(false)

  const [selectedRating, setSelectedRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadReviews() {
      setIsLoadingReviews(true)
      setReviewsError("")

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/reviews/product/${encodeURIComponent(productId)}`,
          { signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load reviews (${response.status}).`,
          )
        }

        if (!Array.isArray(payload)) {
          throw new Error("The server returned an unexpected reviews response.")
        }

        if (!active) return
        setReviews(payload as ProductReview[])
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setReviews([])
        setReviewsError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load reviews. Please try again.",
        )
      } finally {
        if (active) setIsLoadingReviews(false)
      }
    }

    void loadReviews()

    return () => {
      active = false
      controller.abort()
    }
  }, [productId, reviewsReloadKey])

  useEffect(() => {
    if (sessionPending || !isBuyer || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadMyReview() {
      setIsLoadingMyReview(true)
      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/reviews/mine?email=${encodeURIComponent(buyerEmail)}`,
          { signal: controller.signal },
        )
        if (!response.ok) return
        const payload = await response.json().catch(() => null)
        if (!active || !Array.isArray(payload)) return
        const match = (payload as ProductReview[]).find(
          (item) => String(item.productId) === String(productId),
        )
        setMyReview(match ?? null)
      } catch {
        // Ignore network/abort errors for the buyer's own review lookup
      } finally {
        if (active) setIsLoadingMyReview(false)
      }
    }

    void loadMyReview()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isBuyer, productId, sessionPending])

  const averageRating = (() => {
    const productRating = Number(rating ?? 0)
    if (Number.isFinite(productRating) && productRating > 0) {
      return productRating
    }
    if (reviews.length === 0) return 0
    const sum = reviews.reduce(
      (total, review) => total + Number(review.rating ?? 0),
      0,
    )
    return sum / reviews.length
  })()

  const totalReviewCount = Math.max(
    Number(reviewCount ?? 0),
    reviews.length,
    0,
  )

  const activeStarValue = hoverRating || selectedRating

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting || !isBuyer || !buyerEmail || !hasPurchased) return

    if (selectedRating < 1 || selectedRating > 5) {
      const message = "Please select a star rating from 1 to 5."
      setFormError(message)
      toast.error(message)
      return
    }

    const trimmedComment = comment.trim()
    if (!trimmedComment) {
      const message = "Please write a short comment about the product."
      setFormError(message)
      toast.error(message)
      return
    }

    setIsSubmitting(true)
    setFormError("")

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: buyerEmail,
          productId,
          rating: selectedRating,
          comment: trimmedComment,
        }),
      })
      const payload = (await response.json().catch(() => null)) as
        | (ProductReview & {
            productRating?: number
            productReviewCount?: number
            message?: string
          })
        | null

      if (!response.ok || !payload) {
        throw new Error(
          payload?.message || "Could not submit your review. Please try again.",
        )
      }

      const savedReview: ProductReview = {
        _id: payload._id,
        productId: payload.productId ?? productId,
        productTitle: payload.productTitle ?? productTitle,
        buyerName: payload.buyerName,
        rating: payload.rating ?? selectedRating,
        comment: payload.comment ?? trimmedComment,
        createdAt: payload.createdAt,
      }

      setMyReview(savedReview)
      setReviews((current) => [
        savedReview,
        ...current.filter(
          (item) => String(item._id) !== String(savedReview._id),
        ),
      ])
      setSelectedRating(0)
      setHoverRating(0)
      setComment("")
      toast.success("Review submitted successfully.", {
        description:
          "Your rating and comment are now live on this product page.",
      })

      if (
        typeof payload.productRating === "number" &&
        typeof payload.productReviewCount === "number"
      ) {
        onRatingUpdate(payload.productRating, payload.productReviewCount)
      }
    } catch (submitError) {
      const errorMessage =
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your review. Please try again."
      setFormError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const showReviewActionLoading =
    sessionPending ||
    (isBuyer && (isCheckingPurchase || isLoadingMyReview))

  return (
    <section
      aria-labelledby="product-reviews-heading"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
            Reviews
          </p>
          <h2
            id="product-reviews-heading"
            className="mt-1.5 text-[22px] font-extrabold tracking-[-0.025em] text-[#101828] sm:text-[26px]"
          >
            Customer Reviews
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#e8ebf5] bg-white px-4 py-2.5 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.35)]">
          <span className="text-[26px] leading-none font-extrabold tracking-[-0.03em] text-[#101828] tabular-nums">
            {averageRating.toFixed(1)}
          </span>
          <div>
            <StarRating value={averageRating} size="sm" />
            <p className="mt-1 text-[11.5px] text-[#667187]">
              {totalReviewCount === 1
                ? "Based on 1 review"
                : `Based on ${totalReviewCount} reviews`}
            </p>
          </div>
        </div>
      </div>

      {showReviewActionLoading ? (
        <Card className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
          <CardContent
            role="status"
            aria-label="Checking review eligibility"
            className="flex items-center gap-3 p-5"
          >
            <Skeleton className="size-10 rounded-xl bg-[#f0eef8]" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-48 bg-[#edf0f7]" />
              <Skeleton className="h-3 w-72 max-w-full bg-[#edf0f7]" />
            </div>
          </CardContent>
        </Card>
      ) : isGuest ? (
        <Card className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_32px_-28px_rgba(15,23,42,0.4)] ring-0">
          <CardContent className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                <Lock aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h3 className="text-[14.5px] font-bold tracking-[-0.01em] text-[#101828]">
                  Want to leave a review?
                </h3>
                <p className="mt-1 text-[13px] leading-5 text-[#667187]">
                  Only buyers who purchased this product can review it. Log in
                  with your buyer account to continue.
                </p>
              </div>
            </div>
            <Button
              render={<Link href="/login" />}
              nativeButton={false}
              className="h-10 shrink-0 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white hover:bg-[#4f32e9]"
            >
              Log in to review
            </Button>
          </CardContent>
        </Card>
      ) : isRestrictedRole ? (
        <p
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-[#e4e7f2] bg-white px-4 py-3.5 text-[13px] leading-5 text-[#475467]"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-[#5b3df2]"
          />
          <span>
            Only buyers who purchased this product can leave a review.{" "}
            {role === "admin" ? "Admin" : "Seller"} accounts cannot post
            reviews.
          </span>
        </p>
      ) : isBuyer && !hasPurchased ? (
        <p
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-[#e4e7f2] bg-white px-4 py-3.5 text-[13px] leading-5 text-[#475467]"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-[#5b3df2]"
          />
          <span>
            You can leave a review once you buy this product. Reviews are
            limited to verified buyers.
          </span>
        </p>
      ) : myReview ? (
        <Card className="rounded-2xl border border-emerald-200 bg-emerald-50/40 py-0 shadow-none ring-0">
          <CardContent className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-[14.5px] font-bold tracking-[-0.01em] text-[#101828]">
                <CheckCircle2
                  aria-hidden="true"
                  className="size-4 text-emerald-600"
                />
                Your review
              </h3>
              <Badge
                variant="outline"
                className="h-6 rounded-full border-emerald-200 bg-white px-2.5 text-[10.5px] font-bold tracking-[0.04em] text-emerald-700 uppercase"
              >
                Published
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StarRating value={Number(myReview.rating ?? 0)} />
              <span className="text-[11.5px] text-[#667187]">
                {formatDate(myReview.createdAt)}
              </span>
            </div>
            <p className="mt-2.5 text-[13.5px] leading-6 whitespace-pre-line text-[#475467]">
              {myReview.comment}
            </p>
            <p className="mt-3 text-[11.5px] text-[#8b94a7]">
              You have already reviewed this product. Each buyer can post one
              review per product.
            </p>
          </CardContent>
        </Card>
      ) : isBuyer && hasPurchased ? (
        <Card className="overflow-hidden rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_36px_-30px_rgba(15,23,42,0.4)] ring-0">
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#101828]">
              Write a review
            </h3>
            <p className="mt-1 text-[13px] leading-5 text-[#667187]">
              Share your experience with {productTitle}.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <fieldset disabled={isSubmitting}>
                <legend className="text-[12px] font-bold text-[#344054]">
                  Your rating
                </legend>
                <div
                  className="mt-2 flex flex-wrap items-center gap-1.5"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={selectedRating === star}
                      disabled={isSubmitting}
                      onMouseEnter={() => setHoverRating(star)}
                      onFocus={() => setHoverRating(star)}
                      onBlur={() => setHoverRating(0)}
                      onClick={() => {
                        setSelectedRating(star)
                        setFormError("")
                      }}
                      className="rounded-lg p-0.5 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Star
                        aria-hidden="true"
                        className={cn(
                          "size-7 transition-colors",
                          star <= activeStarValue
                            ? "fill-[#f59e0b] text-[#f59e0b]"
                            : "fill-transparent text-[#cfd5e1]",
                        )}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-[12.5px] font-semibold text-[#667187]">
                    {selectedRating > 0
                      ? `${selectedRating} / 5`
                      : "Select a rating"}
                  </span>
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor={`review-comment-${productId}`}
                  className="text-[12px] font-bold text-[#344054]"
                >
                  Your comment
                </label>
                <textarea
                  id={`review-comment-${productId}`}
                  name="comment"
                  rows={4}
                  required
                  value={comment}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setComment(event.target.value)
                    if (formError) setFormError("")
                  }}
                  placeholder="What did you like about this product?"
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#dfe4ef] bg-white px-3.5 py-2.5 text-[13.5px] leading-6 text-[#1c2638] outline-none transition-colors placeholder:text-[#98a2b3] focus:border-[#5b3df2] focus:ring-2 focus:ring-[#5b3df2]/20 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {formError ? (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700"
                >
                  <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                  <span>{formError}</span>
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11.5px] text-[#8b94a7]">
                  Your review appears on this page, the homepage, and your
                  dashboard.
                </p>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9] disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Send aria-hidden="true" className="size-3.5" />
                      Submit review
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {reviewsError ? (
        <Card className="rounded-2xl border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
          <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid size-11 place-items-center rounded-2xl bg-red-100 text-red-600">
              <AlertCircle aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-3 text-[15px] font-bold text-[#1c2638]">
              Could not load reviews
            </h3>
            <p role="alert" className="mt-1 text-[12.5px] text-red-700">
              {reviewsError}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReviewsReloadKey((current) => current + 1)}
              className="mt-4 h-9 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc]"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : isLoadingReviews ? (
        <ReviewsListSkeleton />
      ) : reviews.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[200px] flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
              <MessageSquare
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.8}
              />
            </span>
            <h3 className="mt-4 text-[16px] font-bold tracking-[-0.02em] text-[#1c2638]">
              No reviews yet
            </h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
              This product has not been reviewed yet. Verified buyers can share
              their experience after purchasing.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review, index) => (
            <Card
              key={String(review._id ?? index)}
              className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_30px_-26px_rgba(15,23,42,0.35)] ring-0"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e6e1ff] bg-[#f4f1ff] text-[12px] font-extrabold text-[#5b3df2]"
                    >
                      {getReviewerInitials(review.buyerName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold text-[#101828]">
                        {review.buyerName?.trim() || "Verified Buyer"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StarRating
                          value={Number(review.rating ?? 0)}
                          size="sm"
                        />
                        <span className="text-[11.5px] text-[#8b94a7]">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="h-6 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2.5 text-[10.5px] font-bold text-emerald-700"
                  >
                    Verified purchase
                  </Badge>
                </div>
                <p className="mt-3.5 text-[13.5px] leading-6 whitespace-pre-line text-[#475467]">
                  {review.comment}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
