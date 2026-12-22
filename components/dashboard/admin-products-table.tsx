"use client"

import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ImageIcon,
  Loader2,
  PackageOpen,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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

type StatusFilter = "pending" | "approved" | "rejected" | "all"
type ModerationStatus = "approved" | "rejected"

type AdminProduct = {
  _id: string
  title?: string
  category?: string
  price?: number | string
  image?: string
  status?: string
  featured?: boolean
  sellerName?: string
  sellerEmail?: string
  createdAt?: string
}

type PendingAction = {
  product: AdminProduct
  nextStatus: ModerationStatus
}

type ActionFeedback = {
  type: "success" | "error"
  message: string
}

const STATUS_TABS: readonly { label: string; value: StatusFilter }[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "All", value: "all" },
]

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatPrice(value: unknown) {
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

function getStatusMeta(status?: string) {
  const normalized = (status || "pending").trim().toLowerCase()

  if (normalized === "approved") {
    return {
      label: "approved",
      badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    }
  }

  if (normalized === "rejected") {
    return {
      label: "rejected",
      badgeClassName: "border-red-200 bg-red-50 text-red-700",
      dotClassName: "bg-red-500",
    }
  }

  if (normalized === "pending") {
    return {
      label: "pending",
      badgeClassName: "border-amber-200 bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500",
    }
  }

  return {
    label: normalized || "unknown",
    badgeClassName: "border-[#dfe4ef] bg-[#f7f8fc] text-[#667187]",
    dotClassName: "bg-[#98a2b3]",
  }
}

function ProductStatusBadge({ status }: { status?: string }) {
  const meta = getStatusMeta(status)

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[11px] font-bold capitalize",
        meta.badgeClassName,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", meta.dotClassName)}
      />
      {meta.label}
    </Badge>
  )
}

function ProductFeaturedBadge() {
  return (
    <Badge
      variant="outline"
      className="h-5 gap-1 rounded-full border-amber-200 bg-amber-50 px-2 text-[10.5px] font-bold text-amber-700"
    >
      <Star
        aria-hidden="true"
        className="size-3 fill-amber-500 text-amber-500"
      />
      Featured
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

function AdminProductsSkeleton() {
  return (
    <div role="status" aria-label="Loading products" className="space-y-3">
      <span className="sr-only">Loading products…</span>
      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-28px_rgba(15,23,42,0.35)] ring-0 md:block">
        <div className="space-y-4 p-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-xl bg-[#eef0f8]" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-44 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-32 bg-[#edf0f7]" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
              <Skeleton className="h-6 w-20 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-8 w-36 rounded-lg bg-[#edf0f7]" />
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card
            key={index}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-xl bg-[#eef0f8]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-1/2 bg-[#edf0f7]" />
                </div>
              </div>
              <Skeleton className="h-9 w-full rounded-xl bg-[#edf0f7]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function getEmptyStateCopy(status: StatusFilter) {
  if (status === "pending") {
    return {
      title: "No pending products",
      description:
        "All submitted products have been reviewed. New seller submissions will appear here.",
    }
  }
  if (status === "approved") {
    return {
      title: "No approved products",
      description:
        "Approved products will appear here and become visible on Explore Products.",
    }
  }
  if (status === "rejected") {
    return {
      title: "No rejected products",
      description: "Products you reject will be listed here for reference.",
    }
  }
  return {
    title: "No products found",
    description: "No products have been submitted on PixelMart yet.",
  }
}

function ConfirmationModal({
  action,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  action: PendingAction
  isSubmitting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const isApprove = action.nextStatus === "approved"
  const title = action.product.title?.trim() || "this product"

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
        aria-labelledby="admin-product-confirm-title"
        className="w-full max-w-md rounded-2xl border border-[#e3e7f1] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              isApprove
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600",
            )}
          >
            {isApprove ? (
              <CheckCircle2 aria-hidden="true" className="size-5" />
            ) : (
              <AlertCircle aria-hidden="true" className="size-5" />
            )}
          </span>
          <div>
            <h2
              id="admin-product-confirm-title"
              className="text-[17px] font-bold tracking-[-0.02em] text-[#101828]"
            >
              {isApprove ? "Approve product?" : "Reject product?"}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#667187]">
              {isApprove
                ? `"${title}" will be marked as approved and listed publicly on Explore Products.`
                : `"${title}" will be marked as rejected and hidden from public listings.`}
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
            className={cn(
              "h-10 gap-2 rounded-xl px-4 text-[13px] font-bold text-white",
              isApprove
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-red-600 hover:bg-red-700",
            )}
          >
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Updating…
              </>
            ) : isApprove ? (
              "Confirm Approve"
            ) : (
              "Confirm Reject"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function AdminProductsTable() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminEmail = session?.user?.email?.trim() || ""

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending")
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(
    null,
  )
  const [isDeleting, setIsDeleting] = useState(false)
  const [featureBusyId, setFeatureBusyId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null)

  useEffect(() => {
    if (isSessionPending || !adminEmail) return

    const controller = new AbortController()
    let active = true

    async function loadAdminProducts() {
      setIsLoading(true)
      setError("")

      try {
        const params = new URLSearchParams({
          email: adminEmail,
          status: statusFilter,
        })

        const response = await fetch(
          `${API_BASE_URL}/api/admin/products?${params.toString()}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        )

        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              "Failed to load products for moderation.",
          )
        }

        if (!active) return
        setProducts(Array.isArray(payload) ? (payload as AdminProduct[]) : [])
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setProducts([])
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading products.",
        )
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadAdminProducts()

    return () => {
      active = false
      controller.abort()
    }
  }, [adminEmail, isSessionPending, reloadKey, statusFilter])

  async function handleConfirmStatusChange() {
    if (!pendingAction || !adminEmail || isSubmitting) return

    const { product, nextStatus } = pendingAction
    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/products/${encodeURIComponent(product._id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: adminEmail,
            status: nextStatus,
          }),
        },
      )

      const payload = (await response.json().catch(() => null)) as
        | { message?: string }
        | null

      if (!response.ok) {
        throw new Error(
          payload?.message || "Failed to update product status.",
        )
      }

      const productTitle = product.title?.trim() || "Product"
      const successMessage =
        payload?.message || `"${productTitle}" was ${nextStatus}.`
      setPendingAction(null)
      setFeedback({
        type: "success",
        message: successMessage,
      })
      toast.success(successMessage)
      setReloadKey((current) => current + 1)
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to update product status."
      setPendingAction(null)
      setFeedback({
        type: "error",
        message: errorMessage,
      })
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleToggleFeatured(product: AdminProduct) {
    if (!adminEmail || featureBusyId) return

    const productId = String(product._id)
    const isCurrentlyFeatured = product.featured === true
    const nextFeatured = !isCurrentlyFeatured
    const productTitle = product.title?.trim() || "Product"

    setFeatureBusyId(productId)
    setFeedback(null)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/products/${encodeURIComponent(productId)}/featured`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: adminEmail,
            featured: nextFeatured,
          }),
        },
      )

      const payload = (await response.json().catch(() => null)) as
        | { message?: string; featured?: boolean }
        | null

      if (!response.ok) {
        throw new Error(
          payload?.message || "Failed to update product featured status.",
        )
      }

      const successMessage =
        payload?.message ||
        `"${productTitle}" was ${nextFeatured ? "added to featured" : "removed from featured"}.`
      toast.success(successMessage)
      setFeedback({ type: "success", message: successMessage })
      setReloadKey((current) => current + 1)
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to update product featured status."
      toast.error(errorMessage)
      setFeedback({ type: "error", message: errorMessage })
    } finally {
      setFeatureBusyId(null)
    }
  }

  async function handleConfirmDelete() {
    if (!productToDelete || !adminEmail || isDeleting) return

    const productId = String(productToDelete._id)
    const productTitle = productToDelete.title?.trim() || "Product"

    setIsDeleting(true)
    setFeedback(null)

    try {
      const params = new URLSearchParams({ email: adminEmail })
      const response = await fetch(
        `${API_BASE_URL}/api/admin/products/${encodeURIComponent(productId)}?${params.toString()}`,
        {
          method: "DELETE",
        },
      )

      const payload = (await response.json().catch(() => null)) as
        | { message?: string; mode?: string }
        | null

      if (!response.ok) {
        throw new Error(payload?.message || "Failed to delete product.")
      }

      const successMessage =
        payload?.message ||
        (payload?.mode === "soft"
          ? `"${productTitle}" was archived to preserve buyer history and downloads.`
          : `"${productTitle}" was deleted permanently.`)

      setProductToDelete(null)
      toast.success(successMessage)
      setFeedback({ type: "success", message: successMessage })
      setReloadKey((current) => current + 1)
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete product."
      toast.error(errorMessage)
      setFeedback({ type: "error", message: errorMessage })
    } finally {
      setIsDeleting(false)
    }
  }

  const showLoading = isSessionPending || (Boolean(adminEmail) && isLoading)
  const emptyCopy = getEmptyStateCopy(statusFilter)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter products by status"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#e3e7f1] bg-white p-1 shadow-[0_6px_16px_-14px_rgba(15,23,42,0.3)]"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setFeedback(null)
                  setStatusFilter(tab.value)
                }}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40",
                  isActive
                    ? "bg-[#5b3df2] text-white shadow-[0_8px_16px_-10px_rgba(91,61,242,0.85)]"
                    : "text-[#5c667a] hover:bg-[#f4f6fb] hover:text-[#101828]",
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={() => setReloadKey((current) => current + 1)}
          className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-3.5", isLoading && "animate-spin")}
          />
          Refresh
        </Button>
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
        <AdminProductsSkeleton />
      ) : error ? (
        <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
              <AlertCircle aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-[17px] font-bold text-[#1c2638]">
              Could not load products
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
      ) : products.length === 0 ? (
        <Card className="border border-dashed border-[#dcd5fb] bg-white/75 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid size-13 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
              <PackageOpen aria-hidden="true" className="size-6" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
              {emptyCopy.title}
            </h2>
            <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
              {emptyCopy.description}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.38)] ring-0 md:block">
            <Table>
              <TableHeader className="bg-[#f8f9fd]">
                <TableRow className="border-[#eef1f7] hover:bg-transparent">
                  <TableHead className="px-5 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Product
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Seller
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Category
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Price
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Status
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Date
                  </TableHead>
                  <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => {
                  const normalizedStatus = (product.status || "pending")
                    .trim()
                    .toLowerCase()
                  const isApproved = normalizedStatus === "approved"
                  const isRejected = normalizedStatus === "rejected"
                  const isFeatured = product.featured === true
                  const isFeatureUpdating =
                    featureBusyId === String(product._id)

                  return (
                    <TableRow
                      key={product._id}
                      className="border-[#eef1f7] hover:bg-[#fafbff]"
                    >
                      <TableCell className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <ProductThumbnail
                            image={product.image}
                            title={product.title}
                          />
                          <div className="min-w-0">
                            <p
                              title={product.title}
                              className="max-w-[220px] truncate text-[13.5px] font-bold text-[#101828]"
                            >
                              {product.title?.trim() || "Untitled product"}
                            </p>
                            {isFeatured ? (
                              <div className="mt-1">
                                <ProductFeaturedBadge />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <div className="min-w-0">
                          <p className="max-w-[160px] truncate text-[13px] font-semibold text-[#1c2638]">
                            {product.sellerName?.trim() || "Unknown seller"}
                          </p>
                          <p className="max-w-[180px] truncate text-[11.5px] text-[#667187]">
                            {product.sellerEmail?.trim() || "—"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className="rounded-full border-[#e6e1ff] bg-[#f4f1ff] px-2.5 text-[11px] font-semibold text-[#5b3df2]"
                        >
                          {product.category?.trim() || "Uncategorized"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-[13.5px] font-bold text-[#101828] tabular-nums">
                        {formatPrice(product.price)}
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <ProductStatusBadge status={product.status} />
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-[12.5px] text-[#667187]">
                        {formatDate(product.createdAt)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isApproved}
                            onClick={() =>
                              setPendingAction({
                                product,
                                nextStatus: "approved",
                              })
                            }
                            className="h-8 gap-1 rounded-lg bg-emerald-600 px-2.5 text-[12px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                          >
                            <Check aria-hidden="true" className="size-3.5" />
                            Approve
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isRejected}
                            onClick={() =>
                              setPendingAction({
                                product,
                                nextStatus: "rejected",
                              })
                            }
                            className="h-8 gap-1 rounded-lg border-red-200 bg-red-50/70 px-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 disabled:opacity-45"
                          >
                            <X aria-hidden="true" className="size-3.5" />
                            Reject
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!isApproved || isFeatureUpdating}
                            title={
                              !isApproved
                                ? "Only approved products can be featured."
                                : isFeatured
                                  ? "Remove from homepage featured"
                                  : "Add to homepage featured"
                            }
                            onClick={() => void handleToggleFeatured(product)}
                            className={cn(
                              "h-8 gap-1 rounded-lg px-2.5 text-[12px] font-semibold",
                              isFeatured
                                ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800"
                                : "border-[#dfe4ef] bg-white text-[#475467] hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700",
                            )}
                          >
                            {isFeatureUpdating ? (
                              <Loader2
                                aria-hidden="true"
                                className="size-3.5 animate-spin"
                              />
                            ) : (
                              <Star
                                aria-hidden="true"
                                className={cn(
                                  "size-3.5",
                                  isFeatured &&
                                    "fill-amber-500 text-amber-500",
                                )}
                              />
                            )}
                            {isFeatured ? "Unfeature" : "Feature"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setProductToDelete(product)}
                            title={`Delete ${product.title?.trim() || "product"}`}
                            className="h-8 gap-1 rounded-lg border-red-200 bg-red-50/70 px-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>

          <div className="space-y-3 md:hidden">
            {products.map((product) => {
              const normalizedStatus = (product.status || "pending")
                .trim()
                .toLowerCase()
              const isApproved = normalizedStatus === "approved"
              const isRejected = normalizedStatus === "rejected"
              const isFeatured = product.featured === true
              const isFeatureUpdating = featureBusyId === String(product._id)

              return (
                <Card
                  key={product._id}
                  className="border border-[#e8ebf5] bg-white py-0 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.35)] ring-0"
                >
                  <CardContent className="space-y-3.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductThumbnail
                          image={product.image}
                          title={product.title}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-bold text-[#101828]">
                            {product.title?.trim() || "Untitled product"}
                          </p>
                          <p className="truncate text-[12px] text-[#667187]">
                            {product.sellerName?.trim() || "Unknown seller"} ·{" "}
                            {product.sellerEmail?.trim() || "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <ProductStatusBadge status={product.status} />
                        {isFeatured ? <ProductFeaturedBadge /> : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef1f7] pt-3 text-[12.5px]">
                      <Badge
                        variant="outline"
                        className="rounded-full border-[#e6e1ff] bg-[#f4f1ff] px-2.5 text-[11px] font-semibold text-[#5b3df2]"
                      >
                        {product.category?.trim() || "Uncategorized"}
                      </Badge>
                      <span className="font-bold text-[#101828] tabular-nums">
                        {formatPrice(product.price)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#667187]">
                        <CalendarDays aria-hidden="true" className="size-3.5" />
                        {formatDate(product.createdAt)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isApproved}
                        onClick={() =>
                          setPendingAction({
                            product,
                            nextStatus: "approved",
                          })
                        }
                        className="h-9 gap-1.5 rounded-xl bg-emerald-600 text-[12.5px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                      >
                        <Check aria-hidden="true" className="size-3.5" />
                        Approve
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isRejected}
                        onClick={() =>
                          setPendingAction({
                            product,
                            nextStatus: "rejected",
                          })
                        }
                        className="h-9 gap-1.5 rounded-xl border-red-200 bg-red-50/70 text-[12.5px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-45"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                        Reject
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={!isApproved || isFeatureUpdating}
                        title={
                          !isApproved
                            ? "Only approved products can be featured."
                            : isFeatured
                              ? "Remove from homepage featured"
                              : "Add to homepage featured"
                        }
                        onClick={() => void handleToggleFeatured(product)}
                        className={cn(
                          "h-9 gap-1.5 rounded-xl text-[12.5px] font-semibold",
                          isFeatured
                            ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800"
                            : "border-[#dfe4ef] bg-white text-[#475467] hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700",
                        )}
                      >
                        {isFeatureUpdating ? (
                          <Loader2
                            aria-hidden="true"
                            className="size-3.5 animate-spin"
                          />
                        ) : (
                          <Star
                            aria-hidden="true"
                            className={cn(
                              "size-3.5",
                              isFeatured && "fill-amber-500 text-amber-500",
                            )}
                          />
                        )}
                        {isFeatured ? "Unfeature" : "Feature"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setProductToDelete(product)}
                        title={`Delete ${product.title?.trim() || "product"}`}
                        className="h-9 gap-1.5 rounded-xl border-red-200 bg-red-50/70 text-[12.5px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {pendingAction ? (
        <ConfirmationModal
          action={pendingAction}
          isSubmitting={isSubmitting}
          onCancel={() => setPendingAction(null)}
          onConfirm={handleConfirmStatusChange}
        />
      ) : null}

      <AlertDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setProductToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <span className="grid size-11 place-items-center rounded-xl bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="size-5" />
            </span>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              {`Are you sure you want to delete "${
                productToDelete?.title?.trim() || "this product"
              }"? If it has paid orders, it will be soft-deleted (archived and hidden from public pages) to preserve buyer order history and downloads. Otherwise it will be permanently removed.`}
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
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Delete Product
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
