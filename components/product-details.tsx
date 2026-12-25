"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ImageIcon,
  Info,
  Loader2,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
  Star,
  Tag,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { ProductReviews } from "@/components/product-reviews"
import { WishlistButton } from "@/components/wishlist-button"
import { WishlistProvider } from "@/components/wishlist-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type ProductRecord = {
  _id?: string
  title?: string
  description?: string
  category?: string
  price?: number | string
  image?: string
  tags?: string[]
  sellerName?: string
  rating?: number | string
  reviewCount?: number | string
  totalSales?: number | string
  createdAt?: string
}

type ProductsListResponse = {
  data?: ProductRecord[]
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat("en-US")

function formatPrice(value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? priceFormatter.format(numericValue)
    : "—"
}

function formatRating(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue) ? numericValue.toFixed(1) : "0.0"
}

function formatTotalSales(value: unknown) {
  const numericValue = Number(value ?? 0)
  return Number.isFinite(numericValue)
    ? integerFormatter.format(numericValue)
    : "0"
}

function getSellerInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "S"
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function resolveUserRole(role: unknown) {
  const normalized = typeof role === "string" ? role.trim().toLowerCase() : ""
  if (normalized === "seller" || normalized === "admin") {
    return normalized
  }
  return "buyer"
}

function ProductDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading product details" className="space-y-10">
      <span className="sr-only">Loading product details…</span>
      <Skeleton className="h-9 w-40 rounded-xl bg-[#edf0f7]" />

      <Card className="overflow-hidden rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.38)] ring-0">
        <div className="grid lg:grid-cols-12">
          <div className="border-b border-[#eef1f7] lg:col-span-6 lg:border-r lg:border-b-0">
            <Skeleton className="aspect-[16/11] h-full w-full rounded-none bg-[#eef0f8]" />
          </div>
          <div className="space-y-5 p-6 sm:p-8 lg:col-span-6">
            <Skeleton className="h-6 w-24 rounded-full bg-[#ede9fe]" />
            <Skeleton className="h-8 w-4/5 bg-[#edf0f7]" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-16 bg-[#edf0f7]" />
              <Skeleton className="h-4 w-20 bg-[#edf0f7]" />
            </div>
            <div className="space-y-2.5 pt-1">
              <Skeleton className="h-4 w-full bg-[#edf0f7]" />
              <Skeleton className="h-4 w-11/12 bg-[#edf0f7]" />
              <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-16 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-6 w-20 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-6 w-14 rounded-full bg-[#edf0f7]" />
            </div>
            <Separator className="bg-[#eef1f7]" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-3 w-12 bg-[#edf0f7]" />
                <Skeleton className="h-8 w-28 bg-[#edf0f7]" />
              </div>
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-10 rounded-full bg-[#f0eef8]" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-12 bg-[#edf0f7]" />
                  <Skeleton className="h-4 w-24 bg-[#edf0f7]" />
                </div>
              </div>
            </div>
            <Skeleton className="h-12 w-full rounded-xl bg-[#e8e5ff]" />
          </div>
        </div>
      </Card>

      <div className="space-y-5">
        <Skeleton className="h-7 w-48 bg-[#edf0f7]" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card
              key={index}
              className="overflow-hidden rounded-[18px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none bg-[#eef0f8]" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-4/5 bg-[#edf0f7]" />
                <Skeleton className="h-4 w-2/5 bg-[#edf0f7]" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProductNotFoundState() {
  return (
    <Card className="mx-auto max-w-2xl rounded-[22px] border border-dashed border-[#dcd5fb] bg-white/85 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[340px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
          <PackageSearch aria-hidden="true" className="size-6" strokeWidth={1.8} />
        </span>
        <h1 className="mt-5 text-[22px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Product not found
        </h1>
        <p className="mt-2 max-w-md text-[14px] leading-6 text-[#667187]">
          This product does not exist or is not currently approved for public
          listing.
        </p>
        <Link
          href="/explore"
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5b3df2] px-5 text-[13px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(91,61,242,0.8)] transition-colors hover:bg-[#4f32e9]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Explore Products
        </Link>
      </CardContent>
    </Card>
  )
}

function ProductErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <Card className="mx-auto max-w-2xl rounded-[22px] border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[320px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-red-100 text-red-600">
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 text-[20px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Could not load product
        </h1>
        <p role="alert" className="mt-2 max-w-md text-[13px] leading-6 text-red-700">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Try again
          </Button>
          <Link
            href="/explore"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0d1526] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#18233a]"
          >
            Explore Products
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function RelatedProductCard({ product }: { product: ProductRecord }) {
  const productId = product._id ? String(product._id) : ""
  const title = product.title?.trim() || "Untitled product"
  const category = product.category?.trim() || "Uncategorized"
  const sellerName = product.sellerName?.trim() || "PixelMart Seller"
  const image = product.image?.trim()
  const rating = Number(product.rating ?? 0)
  const totalSales = Number(product.totalSales ?? 0)
  const salesLabel =
    Number.isFinite(totalSales) && totalSales === 1 ? "sale" : "sales"

  return (
    <Link
      href={`/products/${encodeURIComponent(productId)}`}
      prefetch={false}
      className="group block h-full rounded-[18px] outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/35 focus-visible:ring-offset-3"
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-[18px] border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_34px_-28px_rgba(15,23,42,0.38)] ring-0 transition-[transform,border-color,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:border-[#d8d2fa] group-hover:shadow-[0_24px_42px_-26px_rgba(91,61,242,0.38)]">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-[#eef1f7] bg-[linear-gradient(135deg,#f3f0ff_0%,#f8f7fd_55%,#eef4ff_100%)]">
          <ImageIcon
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-[#b9b2e6]"
            strokeWidth={1.6}
          />
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
            <img
              src={image}
              alt={`${title} thumbnail`}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              onError={(event) => {
                event.currentTarget.style.display = "none"
              }}
            />
          ) : null}
          <Badge
            variant="outline"
            className="absolute top-3 left-3 h-6 rounded-full border-[#e6e1ff] bg-white/95 px-2.5 text-[10.5px] font-bold tracking-[0.01em] text-[#5b3df2] shadow-[0_4px_10px_-6px_rgba(15,23,42,0.28)] backdrop-blur-sm"
          >
            {category}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col px-4 pt-4 pb-4">
          <h3 className="line-clamp-2 text-[14.5px] leading-[1.38] font-bold tracking-[-0.015em] text-[#101828] transition-colors duration-200 group-hover:text-[#4f32e9]">
            {title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-[#667187]">
            <span className="inline-flex items-center gap-1">
              <Star
                aria-hidden="true"
                className="size-3.5 fill-[#f59e0b] text-[#f59e0b]"
              />
              <span className="font-semibold text-[#344054]">
                {formatRating(Number.isFinite(rating) ? rating : 0)}
              </span>
            </span>
            <span aria-hidden="true" className="size-1 rounded-full bg-[#cbd3e1]" />
            <span>
              {formatTotalSales(totalSales)} {salesLabel}
            </span>
          </div>

          <div className="flex-1" aria-hidden="true" />

          <div className="mt-3.5 flex items-end justify-between gap-2 border-t border-[#eef1f7] pt-3">
            <p className="text-[16px] leading-none font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
              {formatPrice(product.price)}
            </p>
            <p
              title={sellerName}
              className="max-w-[120px] truncate text-[11.5px] font-semibold text-[#475467]"
            >
              {sellerName}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function ProductDetailsContent({
  productId,
  initialCanceled = false,
}: {
  productId: string
  initialCanceled?: boolean
}) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const [product, setProduct] = useState<ProductRecord | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<ProductRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [checkoutError, setCheckoutError] = useState("")
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [ownedDownloadUrl, setOwnedDownloadUrl] = useState<string | null>(null)
  const [isCheckingOwnership, setIsCheckingOwnership] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    if (!initialCanceled) return
    toast.error(
      "Checkout was canceled. You can try again whenever you're ready.",
      { id: "payment-canceled" },
    )
  }, [initialCanceled])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadProductDetails() {
      setIsLoading(true)
      setNotFound(false)
      setError("")
      setCheckoutError("")
      setImageFailed(false)

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        )

        if (response.status === 404) {
          if (!active) return
          setProduct(null)
          setRelatedProducts([])
          setNotFound(true)
          return
        }

        const payload = (await response.json().catch(() => null)) as
          | (ProductRecord & { message?: string })
          | null

        if (!response.ok || !payload) {
          throw new Error(
            payload?.message || "Failed to load product details.",
          )
        }

        if (!active) return
        setProduct(payload)

        if (payload.category) {
          const relatedParams = new URLSearchParams({
            category: payload.category,
            limit: "5",
          })
          const relatedRes = await fetch(
            `${API_BASE_URL}/api/products?${relatedParams.toString()}`,
            {
              method: "GET",
              signal: controller.signal,
            },
          )

          if (relatedRes.ok) {
            const relatedJson = (await relatedRes
              .json()
              .catch(() => null)) as ProductsListResponse | null
            const filtered = Array.isArray(relatedJson?.data)
              ? relatedJson.data
                  .filter((item) => String(item._id) !== String(payload._id))
                  .slice(0, 4)
              : []
            if (active) {
              setRelatedProducts(filtered)
            }
          } else if (active) {
            setRelatedProducts([])
          }
        } else if (active) {
          setRelatedProducts([])
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setProduct(null)
        setRelatedProducts([])
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading this product.",
        )
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadProductDetails()

    return () => {
      active = false
      controller.abort()
    }
  }, [productId, reloadKey])

  const sessionUser = session?.user as
    | { role?: string | null; name?: string | null; email?: string | null }
    | undefined
  const isGuest = !isSessionPending && !sessionUser
  const role = resolveUserRole(sessionUser?.role)
  const buyerEmail = sessionUser?.email?.trim().toLowerCase() || ""
  const isBuyer = !isSessionPending && Boolean(sessionUser) && role === "buyer"
  const isRestrictedRole =
    !isSessionPending &&
    Boolean(sessionUser) &&
    (role === "seller" || role === "admin")

  useEffect(() => {
    if (!isBuyer || !buyerEmail || !product?._id) return

    const controller = new AbortController()
    let active = true

    async function checkOwnership() {
      setIsCheckingOwnership(true)
      try {
        const res = await apiFetch(
          `${API_BASE_URL}/api/orders/mine?email=${encodeURIComponent(buyerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        if (!res.ok) return
        const orders = (await res.json().catch(() => [])) as Array<{
          productId?: string
          downloadFileUrl?: string
        }>
        if (!active || !Array.isArray(orders)) return
        const match = orders.find(
          (order) => String(order.productId) === String(product?._id),
        )
        setOwnedDownloadUrl(match ? match.downloadFileUrl || "" : null)
      } catch {
        // Ignore abort/network errors for ownership check
      } finally {
        if (active) setIsCheckingOwnership(false)
      }
    }

    checkOwnership()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isBuyer, product?._id])

  if (isLoading) {
    return <ProductDetailsSkeleton />
  }

  if (notFound) {
    return <ProductNotFoundState />
  }

  if (error || !product) {
    return (
      <ProductErrorState
        message={error || "Product details could not be loaded."}
        onRetry={() => setReloadKey((current) => current + 1)}
      />
    )
  }

  const title = product.title?.trim() || "Untitled product"
  const category = product.category?.trim() || "Uncategorized"
  const description =
    product.description?.trim() || "No description provided for this product."
  const sellerName = product.sellerName?.trim() || "PixelMart Seller"
  const image = product.image?.trim()
  const rating = Number(product.rating ?? 0)
  const totalSales = Number(product.totalSales ?? 0)
  const salesLabel =
    Number.isFinite(totalSales) && totalSales === 1 ? "sale" : "sales"
  const tags = Array.isArray(product.tags)
    ? product.tags.map((t) => String(t).trim()).filter(Boolean)
    : []

  async function handleBuyNow() {
    if (isSessionPending || isCheckingOut) return

    if (isGuest) {
      toast.error("Please log in as a buyer to purchase this product.", {
        id: "checkout-error",
      })
      router.push("/login")
      return
    }

    if (isRestrictedRole || !buyerEmail || !product?._id) {
      return
    }

    setIsCheckingOut(true)
    setCheckoutError("")

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: buyerEmail,
          productId: String(product._id),
        }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { url?: string; message?: string }
        | null

      if (!response.ok || !payload?.url) {
        throw new Error(
          payload?.message || "Could not start Stripe checkout.",
        )
      }

      window.location.href = payload.url
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong while starting checkout."
      setCheckoutError(errorMessage)
      toast.error(errorMessage, { id: "checkout-error" })
      setIsCheckingOut(false)
    }
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-xl border border-[#e3e7f1] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#344054] shadow-[0_6px_16px_-12px_rgba(15,23,42,0.3)] transition-colors hover:border-[#cfd6e5] hover:bg-[#f8f9fd] hover:text-[#101828]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Explore
        </Link>
      </div>

      <Card className="overflow-hidden rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-34px_rgba(15,23,42,0.38)] ring-0">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[260px] border-b border-[#eef1f7] bg-[linear-gradient(135deg,#f3f0ff_0%,#f8f7fd_55%,#eef4ff_100%)] lg:col-span-6 lg:min-h-[440px] lg:border-r lg:border-b-0">
            <ImageIcon
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 text-[#b9b2e6]"
              strokeWidth={1.5}
            />
            {image && !imageFailed ? (
              // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
              <img
                src={image}
                alt={`${title} thumbnail`}
                className="relative z-10 size-full object-cover"
                onError={() => setImageFailed(true)}
              />
            ) : null}
          </div>

          <CardContent className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-9">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge
                  variant="outline"
                  className="h-7 rounded-full border-[#e6e1ff] bg-[#f4f1ff] px-3 text-[11.5px] font-bold tracking-[0.02em] text-[#5b3df2]"
                >
                  {category}
                </Badge>

                <div className="flex items-center gap-3 text-[13px] font-medium text-[#667187]">
                  <span className="inline-flex items-center gap-1.5">
                    <Star
                      aria-hidden="true"
                      className="size-4 fill-[#f59e0b] text-[#f59e0b]"
                    />
                    <span className="font-bold text-[#101828]">
                      {formatRating(Number.isFinite(rating) ? rating : 0)}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-[#cbd3e1]"
                  />
                  <span>
                    {formatTotalSales(totalSales)} {salesLabel}
                  </span>
                </div>
              </div>

              <h1 className="mt-4 text-[24px] leading-[1.2] font-extrabold tracking-[-0.025em] text-[#101828] sm:text-[28px]">
                {title}
              </h1>

              <p className="mt-4 text-[14.5px] leading-7 whitespace-pre-line text-[#475467]">
                {description}
              </p>

              {tags.length > 0 ? (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Tag
                    aria-hidden="true"
                    className="size-3.5 text-[#8b94a7]"
                  />
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="rounded-full bg-[#f3f5fa] px-2.5 py-0.5 text-[11.5px] font-medium text-[#475467] hover:bg-[#eaedf5]"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-7 space-y-5">
              <Separator className="bg-[#eef1f7]" />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#8b94a7] uppercase">
                    Price
                  </p>
                  <p className="mt-1 text-[28px] leading-none font-extrabold tracking-[-0.03em] text-[#101828] tabular-nums">
                    {formatPrice(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e6e1ff] bg-[#f4f1ff] text-[12px] font-extrabold text-[#5b3df2]"
                  >
                    {getSellerInitials(sellerName)}
                  </span>
                  <div>
                    <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#8b94a7] uppercase">
                      Seller
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[#1c2638]">
                      {sellerName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {isBuyer && ownedDownloadUrl !== null ? (
                  <div className="space-y-2.5">
                    {ownedDownloadUrl ? (
                      <a
                        href={ownedDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-[14.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(5,150,105,0.85)] transition-all hover:bg-emerald-700"
                      >
                        <Download aria-hidden="true" className="size-4" />
                        Download
                      </a>
                    ) : (
                      <Button
                        type="button"
                        size="lg"
                        disabled
                        className="h-12 w-full gap-2 rounded-xl bg-emerald-600 text-[14.5px] font-bold text-white opacity-70"
                      >
                        <Download aria-hidden="true" className="size-4" />
                        Download unavailable
                      </Button>
                    )}
                    <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[12.5px] font-semibold text-emerald-800">
                      <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                      <span>You already own this product.</span>
                    </p>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    disabled={
                      isSessionPending ||
                      isRestrictedRole ||
                      isCheckingOut ||
                      isCheckingOwnership
                    }
                    onClick={handleBuyNow}
                    className="h-12 w-full gap-2 rounded-xl bg-[#5b3df2] text-[14.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(91,61,242,0.85)] transition-all hover:bg-[#4f32e9] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isCheckingOut ? (
                      <>
                        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                        Redirecting to Stripe…
                      </>
                    ) : (
                      <>
                        <ShoppingBag aria-hidden="true" className="size-4" />
                        {isSessionPending ? "Checking account…" : "Buy Now"}
                      </>
                    )}
                  </Button>
                )}

                <WishlistButton
                  productId={String(product._id ?? productId)}
                  productTitle={title}
                  labeled
                />

                {isRestrictedRole ? (
                  <p
                    role="note"
                    className="flex items-start gap-2 rounded-xl border border-[#e4e7f2] bg-[#f8f9fd] px-3.5 py-2.5 text-[12.5px] leading-5 text-[#475467]"
                  >
                    <Info
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-[#5b3df2]"
                    />
                    <span>
                      {role === "admin" ? "Admin" : "Seller"} accounts cannot
                      purchase products. Sign in with a buyer account to buy.
                    </span>
                  </p>
                ) : null}

                {initialCanceled ? (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] font-medium text-amber-800"
                  >
                    <Info aria-hidden="true" className="size-4 shrink-0" />
                    <span>
                      Checkout was canceled. You can try again whenever you&apos;re
                      ready.
                    </span>
                  </p>
                ) : null}

                {checkoutError ? (
                  <p
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
                  >
                    <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </div>
      </Card>

      <ProductReviews
        key={String(product._id ?? productId)}
        productId={String(product._id ?? productId)}
        productTitle={title}
        rating={Number.isFinite(rating) ? rating : 0}
        reviewCount={Number(product.reviewCount ?? 0)}
        sessionPending={isSessionPending}
        isGuest={isGuest}
        isBuyer={isBuyer}
        isRestrictedRole={isRestrictedRole}
        role={role}
        buyerEmail={buyerEmail}
        hasPurchased={isBuyer && ownedDownloadUrl !== null}
        isCheckingPurchase={isCheckingOwnership}
        onRatingUpdate={(nextRating, nextReviewCount) => {
          setProduct((current) =>
            current
              ? {
                  ...current,
                  rating: nextRating,
                  reviewCount: nextReviewCount,
                }
              : current,
          )
        }}
      />

      {relatedProducts.length > 0 ? (
        <section aria-labelledby="related-products-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="related-products-heading"
                className="text-[20px] font-extrabold tracking-[-0.02em] text-[#101828]"
              >
                Related Products
              </h2>
              <p className="mt-0.5 text-[13px] text-[#667187]">
                More approved products in {category}
              </p>
            </div>
            <Link
              href={`/explore?category=${encodeURIComponent(category)}`}
              className="text-[13px] font-semibold text-[#5b3df2] transition-colors hover:text-[#4f32e9]"
            >
              Browse {category} →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <RelatedProductCard
                key={String(related._id ?? related.title)}
                product={related}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

export function ProductDetails(props: {
  productId: string
  initialCanceled?: boolean
}) {
  return (
    <WishlistProvider>
      <ProductDetailsContent {...props} />
    </WishlistProvider>
  )
}
