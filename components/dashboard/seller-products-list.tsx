"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  ImageIcon,
  Loader2,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogAction,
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

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat("en-US")

type SellerProduct = {
  _id: string
  title?: string
  category?: string
  price?: number | string
  image?: string
  status?: string
  totalSales?: number | string
  createdAt?: string
}

type StatusMeta = {
  label: string
  badgeClassName: string
  dotClassName: string
}

function getStatusMeta(status?: string): StatusMeta {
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

function formatPrice(value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? priceFormatter.format(numericValue)
    : "—"
}

function formatTotalSales(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue) ? integerFormatter.format(numericValue) : "0"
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
  size = "default",
}: {
  image?: string
  title?: string
  size?: "default" | "small"
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8ebf5] bg-[#f7f5ff]",
        size === "small" ? "size-11" : "size-12",
      )}
    >
      {image ? (
        <div
          role="img"
          aria-label={`${title || "Product"} thumbnail`}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${image.replace(/["\\]/g, "\\$&")}")`,
          }}
        />
      ) : (
        <ImageIcon aria-hidden="true" className="size-5 text-[#a5adc0]" />
      )}
    </div>
  )
}

function ProductStatusBadge({ status }: { status?: string }) {
  const meta = getStatusMeta(status)

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[11px] font-bold",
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

function SellerProductsSkeleton() {
  return (
    <div role="status" aria-label="Loading your products">
      <span className="sr-only">Loading your products…</span>

      <div className="hidden overflow-hidden rounded-xl border border-[#e8ebf5] bg-white xl:block">
        <div className="grid grid-cols-[56px_minmax(180px,1fr)_120px_90px_112px_100px_130px] items-center gap-4 border-b border-[#eef1f7] bg-[#fbfcff] px-5 py-3.5">
          <Skeleton className="h-2.5 w-12 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-10 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
          <Skeleton className="h-2.5 w-14 bg-[#edf0f7]" />
        </div>

        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="grid grid-cols-[56px_minmax(180px,1fr)_120px_90px_112px_100px_130px] items-center gap-4 border-b border-[#eef1f7] px-5 py-4 last:border-b-0"
          >
            <Skeleton className="size-11 rounded-xl bg-[#f0eef8]" />
            <Skeleton className="h-4 w-3/4 max-w-[220px] bg-[#edf0f7]" />
            <Skeleton className="h-6 w-20 rounded-lg bg-[#f5f3ff]" />
            <Skeleton className="h-3.5 w-12 bg-[#edf0f7]" />
            <Skeleton className="h-6 w-20 rounded-full bg-[#f0eef8]" />
            <Skeleton className="h-3.5 w-10 bg-[#edf0f7]" />
            <Skeleton className="h-3.5 w-24 bg-[#edf0f7]" />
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
                  <div className="flex items-start justify-between gap-3">
                    <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
                    <Skeleton className="h-6 w-20 rounded-full bg-[#f0eef8]" />
                  </div>
                  <Skeleton className="h-3 w-20 bg-[#edf0f7]" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#fbfcff] p-3">
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
                <Skeleton className="col-span-2 h-3 w-28 bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ProductsErrorState({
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
          Could not load your products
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

function ProductsEmptyState() {
  return (
    <Card className="border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[330px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
          <PackageOpen
            aria-hidden="true"
            className="size-6"
            strokeWidth={1.8}
          />
        </span>
        <h2 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
          No products yet
        </h2>
        <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
          You have not added any digital products yet. Create your first listing
          to start selling on PixelMart.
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

export function SellerProductsList() {
  const { data: session, isPending } = authClient.useSession()
  const email = session?.user?.email ?? ""

  const [products, setProducts] = useState<SellerProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [productToDelete, setProductToDelete] = useState<SellerProduct | null>(
    null,
  )
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirmDelete() {
    if (!productToDelete || !email || isDeleting) return

    setIsDeleting(true)
    const targetTitle = productToDelete.title?.trim() || "Product"

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/products/${encodeURIComponent(String(productToDelete._id))}?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        },
      )
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Could not delete product.")
      }

      setProductToDelete(null)
      toast.success(
        data?.mode === "soft"
          ? `"${targetTitle}" was archived to preserve buyer order history.`
          : `"${targetTitle}" was deleted.`,
      )
      setReloadKey((current) => current + 1)
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete product. Please try again.",
      )
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    if (isPending || !email) return

    const controller = new AbortController()

    async function loadProducts() {
      setIsLoading(true)
      setError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/products/mine?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        )
        const data = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            data?.message ||
              `Could not load your products (${response.status}).`,
          )
        }

        if (!Array.isArray(data)) {
          throw new Error("The server returned an unexpected products response.")
        }

        setProducts(data as SellerProduct[])
      } catch (loadError) {
        if (controller.signal.aborted) return
        setProducts([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your products. Please try again.",
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadProducts()

    return () => controller.abort()
  }, [email, isPending, reloadKey])

  if (isPending) {
    return <SellerProductsSkeleton />
  }

  if (!email) {
    return (
      <ProductsErrorState
        message="We could not determine your seller email. Please log in again."
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  if (isLoading) {
    return <SellerProductsSkeleton />
  }

  if (error) {
    return (
      <ProductsErrorState
        message={error}
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  if (products.length === 0) {
    return <ProductsEmptyState />
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-[#e8ebf5] bg-white shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] xl:block">
        <Table aria-label="Your products" className="min-w-[840px]">
          <TableHeader>
            <TableRow className="border-b border-[#eef1f7] bg-[#fbfcff] hover:bg-[#fbfcff]">
              <TableHead className="h-11 w-[72px] pl-5 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Thumbnail
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Title
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Category
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Price
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Status
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Total sales
              </TableHead>
              <TableHead className="h-11 px-3 text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Created
              </TableHead>
              <TableHead className="h-11 pr-5 pl-3 text-right text-[10px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow
                key={String(product._id)}
                className="border-b border-[#eef1f7] hover:bg-[#fbfaff]"
              >
                <TableCell className="py-3.5 pr-2 pl-5">
                  <ProductThumbnail
                    image={product.image}
                    title={product.title}
                  />
                </TableCell>
                <TableCell className="max-w-[260px] py-3.5 px-3 whitespace-normal">
                  <p
                    title={product.title}
                    className="line-clamp-2 text-[13px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638]"
                  >
                    {product.title || "Untitled product"}
                  </p>
                </TableCell>
                <TableCell className="py-3.5 px-3">
                  <span className="inline-flex h-6 items-center rounded-lg bg-[#f5f3ff] px-2.5 text-[11.5px] font-semibold text-[#5b3df2]">
                    {product.category || "—"}
                  </span>
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[13px] font-bold tabular-nums text-[#1c2638]">
                  {formatPrice(product.price)}
                </TableCell>
                <TableCell className="py-3.5 px-3">
                  <ProductStatusBadge status={product.status} />
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[13px] font-semibold tabular-nums text-[#475467]">
                  {formatTotalSales(product.totalSales)}
                </TableCell>
                <TableCell className="py-3.5 px-3 text-[12.5px] text-[#667187]">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-3.5 text-[#98a2b3]"
                    />
                    {formatDate(product.createdAt)}
                  </span>
                </TableCell>
                <TableCell className="py-3.5 pr-5 pl-3 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Button
                      render={
                        <Link
                          href={`/dashboard/seller/products/${encodeURIComponent(String(product._id))}/edit`}
                        />
                      }
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 rounded-lg border-[#dfe4ef] bg-white px-2.5 text-[12px] font-semibold text-[#344054] hover:border-[#c6bbfa] hover:bg-[#f5f3ff] hover:text-[#5b3df2]"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setProductToDelete(product)}
                      className="h-8 gap-1.5 rounded-lg border-red-200 bg-red-50/70 px-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {products.map((product) => (
          <Card
            key={String(product._id)}
            className="border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.45)] ring-0"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <ProductThumbnail
                  image={product.image}
                  title={product.title}
                  size="small"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-2 text-[13.5px] leading-5 font-bold tracking-[-0.01em] text-[#1c2638]">
                      {product.title || "Untitled product"}
                    </h2>
                    <ProductStatusBadge status={product.status} />
                  </div>
                  <p className="mt-1.5 inline-flex h-5 items-center rounded-md bg-[#f5f3ff] px-2 text-[10.5px] font-semibold text-[#5b3df2]">
                    {product.category || "—"}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] p-3">
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Price
                  </dt>
                  <dd className="mt-1 text-[13px] font-bold tabular-nums text-[#1c2638]">
                    {formatPrice(product.price)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Total sales
                  </dt>
                  <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#475467]">
                    {formatTotalSales(product.totalSales)}
                  </dd>
                </div>
                <div className="col-span-2 border-t border-[#eef1f7] pt-2.5">
                  <dt className="text-[10px] font-bold tracking-[0.1em] text-[#8b94a7] uppercase">
                    Created
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] text-[#667187]">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-3.5 text-[#98a2b3]"
                    />
                    {formatDate(product.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Button
                  render={
                    <Link
                      href={`/dashboard/seller/products/${encodeURIComponent(String(product._id))}/edit`}
                    />
                  }
                  nativeButton={false}
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white text-[12.5px] font-semibold text-[#344054] hover:border-[#c6bbfa] hover:bg-[#f5f3ff] hover:text-[#5b3df2]"
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setProductToDelete(product)}
                  className="h-9 gap-1.5 rounded-xl border-red-200 bg-red-50/70 text-[12.5px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setProductToDelete(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              {productToDelete && Number(productToDelete.totalSales ?? 0) > 0
                ? `"${productToDelete.title || "This product"}" has existing sales, so it will be archived (hidden from public pages) to keep buyer order history and downloads working.`
                : `Are you sure you want to delete "${productToDelete?.title || "this product"}"? This action cannot be undone if it has no paid orders.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467]"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault()
                void handleConfirmDelete()
              }}
              className="h-10 gap-2 rounded-xl bg-red-600 px-4 text-[13px] font-bold text-white hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete Product"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
