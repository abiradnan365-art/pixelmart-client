"use client"

import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Heart,
  HeartOff,
  ImageIcon,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Star,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  useWishlist,
  type WishlistProduct,
} from "@/components/wishlist-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const SKELETON_CARD_COUNT = 3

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
  return Number.isFinite(numericValue) ? priceFormatter.format(numericValue) : "—"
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

function BuyerWishlistSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your wishlist"
      className="space-y-4"
    >
      <span className="sr-only">Loading your wishlist…</span>
      <Skeleton className="h-3.5 w-32 bg-[#edf0f7]" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
          <Card
            key={index}
            className="overflow-hidden rounded-[18px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none bg-[#eef0f8]" />
            <CardContent className="space-y-3 p-4">
              <Skeleton className="h-4 w-4/5 bg-[#edf0f7]" />
              <Skeleton className="h-4 w-3/5 bg-[#edf0f7]" />
              <div className="flex items-center gap-2.5 pt-0.5">
                <Skeleton className="h-3 w-14 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-16 bg-[#edf0f7]" />
              </div>
              <div className="flex items-end justify-between border-t border-[#eef1f7] pt-4">
                <div className="space-y-2">
                  <Skeleton className="h-2.5 w-10 bg-[#edf0f7]" />
                  <Skeleton className="h-5 w-20 bg-[#edf0f7]" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="size-8 rounded-full bg-[#f0eef8]" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-2.5 w-10 bg-[#edf0f7]" />
                    <Skeleton className="h-3.5 w-20 bg-[#edf0f7]" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Skeleton className="h-9 rounded-xl bg-[#e8e5ff]" />
                <Skeleton className="h-9 rounded-xl bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function WishlistCard({ product }: { product: WishlistProduct }) {
  const { toggleWishlist, pendingIds } = useWishlist()

  const productId = product._id ? String(product._id) : ""
  const title = product.title?.trim() || "Untitled product"
  const category = product.category?.trim() || "Uncategorized"
  const sellerName = product.sellerName?.trim() || "PixelMart Seller"
  const image = product.image?.trim()
  const rating = Number(product.rating ?? 0)
  const totalSales = Number(product.totalSales ?? 0)
  const salesLabel =
    Number.isFinite(totalSales) && totalSales === 1 ? "sale" : "sales"
  const isRemoving = Boolean(productId) && pendingIds.includes(productId)

  return (
    <Card className="flex h-full flex-col overflow-hidden rounded-[18px] border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_34px_-28px_rgba(15,23,42,0.38)] ring-0">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[#eef1f7] bg-[linear-gradient(135deg,#f3f0ff_0%,#f8f7fd_55%,#eef4ff_100%)]">
        <ImageIcon
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 size-9 -translate-x-1/2 -translate-y-1/2 text-[#b9b2e6]"
          strokeWidth={1.6}
        />
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
          <img
            src={image}
            alt={`${title} thumbnail`}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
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
        <h2 className="line-clamp-2 text-[15px] leading-[1.38] font-bold tracking-[-0.015em] text-[#101828]">
          {title}
        </h2>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium text-[#667187]">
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

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#eef1f7] pt-3.5">
          <div>
            <p className="text-[9.5px] font-bold tracking-[0.14em] text-[#8b94a7] uppercase">
              Price
            </p>
            <p className="mt-1 flex items-baseline gap-1.5 text-[17px] leading-none font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
              {formatPrice(product.price)}
              <span className="text-[9.5px] font-bold tracking-[0.12em] text-[#8b94a7] uppercase">
                USD
              </span>
            </p>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-[#e6e1ff] bg-[#f4f1ff] text-[10px] font-extrabold text-[#5b3df2]"
            >
              {getSellerInitials(sellerName)}
            </span>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-[#8b94a7] uppercase">
                Seller
              </p>
              <p
                title={sellerName}
                className="mt-0.5 max-w-[112px] truncate text-[12px] leading-4 font-semibold text-[#344054] sm:max-w-[138px]"
              >
                {sellerName}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button
            render={
              <Link
                href={`/products/${encodeURIComponent(productId)}`}
                prefetch={false}
              />
            }
            nativeButton={false}
            className="h-9 gap-1.5 rounded-xl bg-[#5b3df2] px-3 text-[12.5px] font-bold text-white shadow-[0_10px_20px_-12px_rgba(91,61,242,0.85)] hover:bg-[#4f32e9]"
          >
            <ShoppingBag aria-hidden="true" className="size-3.5" />
            View Product
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={!productId || isRemoving}
            onClick={() => void toggleWishlist(productId)}
            className={cn(
              "h-9 gap-1.5 rounded-xl border-[#fecdd3] bg-white px-3 text-[12.5px] font-bold text-rose-600 hover:border-[#fda4af] hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60",
            )}
          >
            {isRemoving ? (
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            ) : (
              <HeartOff aria-hidden="true" className="size-3.5" />
            )}
            {isRemoving ? "Removing…" : "Remove"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function BuyerWishlistContent() {
  const {
    isBuyer,
    products,
    isLoading,
    error,
    refreshWishlist,
  } = useWishlist()

  if (isLoading) {
    return <BuyerWishlistSkeleton />
  }

  if (!isBuyer) {
    return (
      <Card className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-13 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
            <Heart aria-hidden="true" className="size-6" strokeWidth={1.8} />
          </span>
          <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
            Wishlist is for buyers
          </h2>
          <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
            Sign in with a buyer account to save products and manage your
            wishlist.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
            <AlertCircle aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
            Could not load your wishlist
          </h2>
          <p
            role="alert"
            className="mt-1.5 max-w-md text-[13px] leading-6 text-red-700"
          >
            {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={refreshWishlist}
            className="mt-5 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (products.length === 0) {
    return (
      <Card className="border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[320px] flex-col items-center justify-center px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
            <Heart aria-hidden="true" className="size-6" strokeWidth={1.8} />
          </span>
          <h2 className="mt-5 text-[18px] font-bold tracking-[-0.02em] text-[#1c2638]">
            Your wishlist is empty
          </h2>
          <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
            Tap the heart on any approved product in Explore or on the homepage
            to save it here for later.
          </p>
          <Button
            render={<Link href="/explore" prefetch={false} />}
            nativeButton={false}
            className="mt-5 h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_12px_24px_-14px_rgba(91,61,242,0.85)] hover:bg-[#4f32e9]"
          >
            Explore products
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-[12.5px] font-medium text-[#667187]">
        {products.length} saved{" "}
        {products.length === 1 ? "product" : "products"}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <WishlistCard
            key={String(product._id ?? product.title)}
            product={product}
          />
        ))}
      </div>
    </div>
  )
}

export function BuyerWishlist() {
  return <BuyerWishlistContent />
}
