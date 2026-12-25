"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import {
  AlertCircle,
  CalendarDays,
  Loader2,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { StarRating } from "@/components/star-rating"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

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

type UpdateReviewResponse = {
  message?: string
  review?: Partial<BuyerReview>
  productRating?: number
  productReviewCount?: number
}

type DeleteReviewResponse = {
  message?: string
  productId?: string
  productRating?: number
  productReviewCount?: number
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
        <div className="grid grid-cols-[minmax(180px,1.2fr)_120px_minmax(200px,2fr)_120px_150px] items-center gap-4 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-3.5">
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="ml-auto h-2.5 w-14 bg-[#edf0f7]" />
        </div>
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="grid grid-cols-[minmax(180px,1.2fr)_120px_minmax(200px,2fr)_120px_150px] items-center gap-4 border-b border-[#eef1f7] px-5 py-4 last:border-b-0"
          >
            <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
            <Skeleton className="h-4 w-20 bg-[#edf0f7]" />
            <Skeleton className="h-4 w-full bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
            <Skeleton className="ml-auto h-8 w-28 rounded-lg bg-[#edf0f7]" />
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
              <div className="flex justify-end gap-2 border-t border-[#eef1f7] pt-3">
                <Skeleton className="h-9 w-20 rounded-xl bg-[#edf0f7]" />
                <Skeleton className="h-9 w-20 rounded-xl bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ReviewActions({
  review,
  disabled,
  mobile = false,
  className,
  onEdit,
  onDelete,
}: {
  review: BuyerReview
  disabled: boolean
  mobile?: boolean
  className?: string
  onEdit: (review: BuyerReview) => void
  onDelete: (review: BuyerReview) => void
}) {
  const buttonSizeClassName = mobile
    ? "h-9 gap-1.5 rounded-xl px-3 text-[12.5px]"
    : "h-8 gap-1.5 rounded-lg px-2.5 text-[12px]"

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled}
        onClick={() => onEdit(review)}
        className={cn(
          buttonSizeClassName,
          "border-[#d9d6fb] bg-[#f7f5ff] font-semibold text-[#5b3df2] hover:bg-[#efebff] hover:text-[#4f32e9] disabled:opacity-45",
        )}
      >
        <Pencil aria-hidden="true" className="size-3.5" />
        Edit
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled}
        onClick={() => onDelete(review)}
        className={cn(
          buttonSizeClassName,
          "border-red-200 bg-red-50/70 font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 disabled:opacity-45",
        )}
      >
        <Trash2 aria-hidden="true" className="size-3.5" />
        Delete
      </Button>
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

  const [editingReview, setEditingReview] = useState<BuyerReview | null>(null)
  const [editRating, setEditRating] = useState(0)
  const [editHoverRating, setEditHoverRating] = useState(0)
  const [editComment, setEditComment] = useState("")
  const [editError, setEditError] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  const [reviewToDelete, setReviewToDelete] = useState<BuyerReview | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (isSessionPending || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadReviews() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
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

  const isMutating = isUpdating || isDeleting
  const activeEditStar = editHoverRating || editRating

  function openEditDialog(review: BuyerReview) {
    if (isMutating) return
    setEditingReview(review)
    setEditRating(Number(review.rating ?? 0))
    setEditHoverRating(0)
    setEditComment(review.comment ?? "")
    setEditError("")
  }

  function closeEditDialog() {
    if (isUpdating) return
    setEditingReview(null)
    setEditHoverRating(0)
    setEditError("")
  }

  function openDeleteDialog(review: BuyerReview) {
    if (isMutating) return
    setReviewToDelete(review)
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingReview || !buyerEmail || isUpdating) return

    if (!Number.isInteger(editRating) || editRating < 1 || editRating > 5) {
      const message = "Please select a star rating from 1 to 5."
      setEditError(message)
      toast.error(message)
      return
    }

    const trimmedComment = editComment.trim()
    if (!trimmedComment) {
      const message = "Please write a short comment about your review."
      setEditError(message)
      toast.error(message)
      return
    }

    setIsUpdating(true)
    setEditError("")

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/reviews/${encodeURIComponent(editingReview._id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: buyerEmail,
            rating: editRating,
            comment: trimmedComment,
          }),
        },
      )
      const payload = (await response
        .json()
        .catch(() => null)) as UpdateReviewResponse | null

      if (!response.ok || !payload) {
        throw new Error(
          payload?.message || "Could not update your review. Please try again.",
        )
      }

      const updatedReview = payload.review
      const updatedRating = Number(updatedReview?.rating ?? editRating)
      const updatedComment =
        typeof updatedReview?.comment === "string"
          ? updatedReview.comment
          : trimmedComment

      setReviews((current) =>
        current.map((item) =>
          String(item._id) === String(editingReview._id)
            ? {
                ...item,
                ...updatedReview,
                rating: updatedRating,
                comment: updatedComment,
              }
            : item,
        ),
      )
      setEditingReview(null)
      setEditError("")
      toast.success("Review updated successfully.", {
        description: "Your review and the product rating have been updated.",
      })
      setReloadKey((current) => current + 1)
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Could not update your review. Please try again."
      setEditError(message)
      toast.error(message)
    } finally {
      setIsUpdating(false)
    }
  }

  async function handleConfirmDelete() {
    if (!reviewToDelete || !buyerEmail || isDeleting) return

    const review = reviewToDelete
    setIsDeleting(true)

    try {
      const params = new URLSearchParams({ email: buyerEmail })
      const response = await apiFetch(
        `${API_BASE_URL}/api/reviews/${encodeURIComponent(
          review._id,
        )}?${params.toString()}`,
        { method: "DELETE" },
      )
      const payload = (await response
        .json()
        .catch(() => null)) as DeleteReviewResponse | null

      if (!response.ok) {
        throw new Error(
          payload?.message || "Could not delete your review. Please try again.",
        )
      }

      setReviews((current) =>
        current.filter((item) => String(item._id) !== String(review._id)),
      )
      setReviewToDelete(null)
      toast.success("Review deleted successfully.", {
        description:
          "The review was removed and the product rating has been recalculated.",
      })
      setReloadKey((current) => current + 1)
    } catch (deleteError) {
      setReviewToDelete(null)
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete your review. Please try again.",
      )
    } finally {
      setIsDeleting(false)
    }
  }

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
        <div className="overflow-x-auto">
          <Table aria-label="Your reviews" className="min-w-[780px]">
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
                <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.map((review) => (
                <TableRow
                  key={String(review._id)}
                  className="border-[#eef1f7] hover:bg-[#fafbff]"
                >
                  <TableCell className="max-w-[260px] px-5 py-3.5">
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
                  <TableCell className="max-w-[300px] px-4 py-3.5">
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
                  <TableCell className="px-5 py-3.5">
                    <ReviewActions
                      review={review}
                      disabled={isMutating}
                      className="justify-end"
                      onEdit={openEditDialog}
                      onDelete={openDeleteDialog}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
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
              <ReviewActions
                review={review}
                disabled={isMutating}
                mobile
                className="justify-end border-t border-[#eef1f7] pt-3"
                onEdit={openEditDialog}
                onDelete={openDeleteDialog}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={Boolean(editingReview)}
        onOpenChange={(open) => {
          if (!open) closeEditDialog()
        }}
      >
        <DialogContent
          showCloseButton={!isUpdating}
          className="sm:max-w-lg"
          aria-describedby="edit-review-description"
        >
          <DialogHeader>
            <DialogTitle>Edit your review</DialogTitle>
            <DialogDescription id="edit-review-description">
              Update your rating and comment for{" "}
              <span className="font-semibold text-[#344054]">
                {editingReview?.productTitle || "this product"}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          {editingReview ? (
            <form onSubmit={handleEditSubmit} className="mt-1 space-y-5">
              <fieldset disabled={isUpdating}>
                <legend className="text-[12px] font-bold text-[#344054]">
                  Your rating
                </legend>
                <div
                  className="mt-2 flex flex-wrap items-center gap-1.5"
                  onMouseLeave={() => setEditHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={editRating === star}
                      disabled={isUpdating}
                      onMouseEnter={() => setEditHoverRating(star)}
                      onFocus={() => setEditHoverRating(star)}
                      onBlur={() => setEditHoverRating(0)}
                      onClick={() => {
                        setEditRating(star)
                        if (editError) setEditError("")
                      }}
                      className="rounded-lg p-0.5 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Star
                        aria-hidden="true"
                        className={cn(
                          "size-7 transition-colors",
                          star <= activeEditStar
                            ? "fill-[#f59e0b] text-[#f59e0b]"
                            : "fill-transparent text-[#cfd5e1]",
                        )}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-[12.5px] font-semibold text-[#667187]">
                    {editRating > 0
                      ? `${editRating} / 5`
                      : "Select a rating"}
                  </span>
                </div>
              </fieldset>

              <div className="space-y-2">
                <Label
                  htmlFor="edit-review-comment"
                  className="text-[12px] font-bold text-[#344054]"
                >
                  Your comment
                </Label>
                <Textarea
                  id="edit-review-comment"
                  name="comment"
                  rows={4}
                  required
                  value={editComment}
                  disabled={isUpdating}
                  onChange={(event) => {
                    setEditComment(event.target.value)
                    if (editError) setEditError("")
                  }}
                  placeholder="What did you like about this product?"
                  className="min-h-[112px] resize-y rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 py-2.5 text-[13.5px] leading-6 text-[#1c2638] placeholder:text-[#98a2b3] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
                />
              </div>

              {editError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] leading-5 font-medium text-red-700"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{editError}</span>
                </p>
              ) : null}

              <DialogFooter className="pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isUpdating}
                  onClick={closeEditDialog}
                  className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9] disabled:opacity-70"
                >
                  {isUpdating ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Save changes
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setReviewToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <span className="grid size-11 place-items-center rounded-xl bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="size-5" />
            </span>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              Your review for &ldquo;
              {reviewToDelete?.productTitle || "this product"}&rdquo; will be
              permanently removed. The product&apos;s average rating and review
              count will be recalculated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
              className="h-10 gap-2 rounded-xl bg-red-600 px-4 text-[13px] font-bold text-white hover:bg-red-700 disabled:opacity-70"
            >
              {isDeleting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Delete review
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
