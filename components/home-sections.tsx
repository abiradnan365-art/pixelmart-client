"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Code2,
  FolderKanban,
  Layers,
  Palette,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react"

import { ProductCard, type ExploreProduct } from "@/components/explore-products"
import { WishlistProvider } from "@/components/wishlist-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type CategorySummary = {
  category: string
  count: number
}

type TopSeller = {
  sellerId?: string
  name: string
  totalProducts: number
  totalSales: number
}

type HomeStats = {
  totalProducts: number
  totalSellers: number
  totalSales: number
}

type HomeReview = {
  _id?: string
  userName?: string
  reviewerName?: string
  buyerName?: string
  productTitle?: string
  rating?: number
  comment?: string
  createdAt?: string
}

type HomePayload = {
  categories: CategorySummary[]
  featured: ExploreProduct[]
  trending: ExploreProduct[]
  topSellers: TopSeller[]
  stats: HomeStats
  reviews: HomeReview[]
}

const integerFormatter = new Intl.NumberFormat("en-US")

function formatCount(value: unknown) {
  const num = Number(value ?? 0)
  return Number.isFinite(num) ? integerFormatter.format(num) : "0"
}

function getSellerInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "S"
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function getCategoryIcon(category: string) {
  const normalized = category.trim().toLowerCase()
  if (normalized.includes("ui")) return Layers
  if (normalized.includes("template")) return FolderKanban
  if (normalized.includes("graphic")) return Palette
  if (normalized.includes("book")) return BookOpen
  if (normalized.includes("code")) return Code2
  return Sparkles
}

function HomeSectionsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading marketplace sections"
      className="mx-auto w-full max-w-[1332px] space-y-16 px-5 py-12 sm:px-8 lg:px-6"
    >
      <span className="sr-only">Loading marketplace sections…</span>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Card
            key={idx}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="flex items-center gap-4 p-5">
              <Skeleton className="size-11 rounded-xl bg-[#f1eeff]" />
              <div className="space-y-2">
                <Skeleton className="h-3 w-24 bg-[#edf0f7]" />
                <Skeleton className="h-6 w-16 bg-[#edf0f7]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-5">
        <Skeleton className="h-7 w-52 bg-[#edf0f7]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl bg-[#edf0f7]" />
          ))}
        </div>
      </div>

      <div className="space-y-5">
        <Skeleton className="h-7 w-52 bg-[#edf0f7]" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card
              key={idx}
              className="overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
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

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string
  title: string
  description: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#0f172a] sm:text-[28px]">
          {title}
        </h2>
        <p className="mt-1 text-[14px] text-[#667187]">{description}</p>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5b3df2] transition-colors hover:text-[#4f32e9]"
        >
          {linkLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </div>
  )
}

function HomeSectionsContent() {
  const [data, setData] = useState<HomePayload | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadHome() {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch(`${API_BASE_URL}/api/home`, {
          method: "GET",
          signal: controller.signal,
        })

        const payload = (await response.json().catch(() => null)) as
          | (HomePayload & { message?: string })
          | null

        if (!response.ok || !payload) {
          throw new Error(
            payload?.message || "Failed to load marketplace highlights.",
          )
        }

        if (!active) return
        setData({
          categories: Array.isArray(payload.categories)
            ? payload.categories
            : [],
          featured: Array.isArray(payload.featured) ? payload.featured : [],
          trending: Array.isArray(payload.trending) ? payload.trending : [],
          topSellers: Array.isArray(payload.topSellers)
            ? payload.topSellers
            : [],
          stats: payload.stats ?? {
            totalProducts: 0,
            totalSellers: 0,
            totalSales: 0,
          },
          reviews: Array.isArray(payload.reviews) ? payload.reviews : [],
        })
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setData(null)
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading homepage data.",
        )
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadHome()

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadKey])

  if (isLoading) {
    return <HomeSectionsSkeleton />
  }

  if (error || !data) {
    return (
      <div className="mx-auto w-full max-w-[1332px] px-5 py-12 sm:px-8 lg:px-6">
        <Card className="border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
              <AlertCircle aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-[18px] font-bold text-[#1c2638]">
              Could not load marketplace highlights
            </h2>
            <p role="alert" className="mt-1.5 text-[13px] text-red-700">
              {error || "Unable to reach the marketplace API."}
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
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1332px] space-y-16 px-5 pt-4 pb-20 sm:px-8 lg:px-6">
      {/* Live Marketplace Stats */}
      <section
        aria-label="Marketplace statistics"
        className="animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_32px_-26px_rgba(15,23,42,0.3)] ring-0">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#7c8597] uppercase">
                  Approved Assets
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
                  {formatCount(data.stats.totalProducts)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_32px_-26px_rgba(15,23,42,0.3)] ring-0">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eef4ff] text-[#2563eb]">
                <Users aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#7c8597] uppercase">
                  Verified Sellers
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
                  {formatCount(data.stats.totalSellers)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_32px_-26px_rgba(15,23,42,0.3)] ring-0">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <TrendingUp aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#7c8597] uppercase">
                  Total Downloads
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
                  {formatCount(data.stats.totalSales)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Popular Categories */}
      {data.categories.length > 0 ? (
        <section
          aria-labelledby="popular-categories-heading"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500 motion-reduce:animate-none"
        >
          <SectionHeading
            eyebrow="Browse by Category"
            title="Popular Categories"
            description="Jump straight into approved digital products by discipline."
            href="/explore"
            linkLabel="Explore all"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {data.categories.map((item) => {
              const Icon = getCategoryIcon(item.category)
              const countLabel = item.count === 1 ? "product" : "products"

              return (
                <Link
                  key={item.category}
                  href={`/explore?category=${encodeURIComponent(item.category)}`}
                  className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/35 focus-visible:ring-offset-2"
                >
                  <Card className="h-full rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_30px_-26px_rgba(15,23,42,0.35)] ring-0 transition-[transform,border-color,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:border-[#d8d2fa] group-hover:shadow-[0_20px_36px_-24px_rgba(91,61,242,0.35)]">
                    <CardContent className="flex items-center gap-3.5 p-5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f4f1ff] text-[#5b3df2] transition-colors group-hover:bg-[#5b3df2] group-hover:text-white">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <h3
                          id={
                            item === data.categories[0]
                              ? "popular-categories-heading"
                              : undefined
                          }
                          className="truncate text-[15px] font-bold text-[#101828] group-hover:text-[#4f32e9]"
                        >
                          {item.category}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] font-medium text-[#667187]">
                          {formatCount(item.count)} {countLabel}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}

      {/* Featured Products */}
      {data.featured.length > 0 ? (
        <section
          aria-labelledby="featured-products-heading"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500 motion-reduce:animate-none"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                Curated Picks
              </p>
              <h2
                id="featured-products-heading"
                className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#0f172a] sm:text-[28px]"
              >
                Featured Products
              </h2>
              <p className="mt-1 text-[14px] text-[#667187]">
                Freshly approved and standout releases from PixelMart creators.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5b3df2] transition-colors hover:text-[#4f32e9]"
            >
              View all products
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.featured.map((product) => (
              <ProductCard
                key={String(product._id ?? product.title)}
                product={product}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Trending Products */}
      {data.trending.length > 0 ? (
        <section
          aria-labelledby="trending-products-heading"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500 motion-reduce:animate-none"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                Most Popular
              </p>
              <h2
                id="trending-products-heading"
                className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#0f172a] sm:text-[28px]"
              >
                Trending Products
              </h2>
              <p className="mt-1 text-[14px] text-[#667187]">
                Top-selling approved assets ordered by total sales.
              </p>
            </div>
            <Link
              href="/explore?sort=popular"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5b3df2] transition-colors hover:text-[#4f32e9]"
            >
              Browse popular
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.trending.map((product) => (
              <ProductCard
                key={String(product._id ?? product.title)}
                product={product}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Top Sellers */}
      {data.topSellers.length > 0 ? (
        <section
          aria-labelledby="top-sellers-heading"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500 motion-reduce:animate-none"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                Creators
              </p>
              <h2
                id="top-sellers-heading"
                className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#0f172a] sm:text-[28px]"
              >
                Top Sellers
              </h2>
              <p className="mt-1 text-[14px] text-[#667187]">
                Independent studios and creators shipping approved products.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.topSellers.map((seller, index) => {
              const productLabel =
                seller.totalProducts === 1 ? "product" : "products"
              const salesLabel = seller.totalSales === 1 ? "sale" : "sales"

              return (
                <Card
                  key={`${seller.name}-${index}`}
                  className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_30px_-26px_rgba(15,23,42,0.35)] ring-0"
                >
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="grid size-12 shrink-0 place-items-center rounded-full border border-[#e6e1ff] bg-[#f4f1ff] text-[13px] font-extrabold text-[#5b3df2]"
                      >
                        {getSellerInitials(seller.name)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-bold text-[#101828]">
                          {seller.name}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] font-medium text-[#667187]">
                          {formatCount(seller.totalProducts)} {productLabel} ·{" "}
                          {formatCount(seller.totalSales)} {salesLabel}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 rounded-full border-[#e6e1ff] bg-[#f8f7ff] px-2.5 text-[11px] font-bold text-[#5b3df2]"
                    >
                      #{index + 1}
                    </Badge>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      ) : null}

      {/* Customer Reviews (only rendered when real reviews exist) */}
      {data.reviews.length > 0 ? (
        <section
          aria-labelledby="customer-reviews-heading"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500 motion-reduce:animate-none"
        >
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
              Verified Feedback
            </p>
            <h2
              id="customer-reviews-heading"
              className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#0f172a] sm:text-[28px]"
            >
              Customer Reviews
            </h2>
            <p className="mt-1 text-[14px] text-[#667187]">
              What buyers say about their PixelMart downloads.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.reviews.map((review, index) => {
              const reviewer =
                review.userName?.trim() ||
                review.reviewerName?.trim() ||
                review.buyerName?.trim() ||
                "Verified Buyer"
              const ratingValue = Number(review.rating ?? 5)

              return (
                <Card
                  key={String(review._id ?? index)}
                  className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_30px_-26px_rgba(15,23,42,0.35)] ring-0"
                >
                  <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center gap-1 text-[#f59e0b]">
                        <Star
                          aria-hidden="true"
                          className="size-4 fill-[#f59e0b]"
                        />
                        <span className="text-[13px] font-bold text-[#101828]">
                          {Number.isFinite(ratingValue)
                            ? ratingValue.toFixed(1)
                            : "5.0"}
                        </span>
                      </div>
                      {review.comment ? (
                        <p className="mt-3 text-[13.5px] leading-6 text-[#475467]">
                          “{review.comment}”
                        </p>
                      ) : null}
                    </div>

                    <div className="border-t border-[#eef1f7] pt-3">
                      <p className="text-[13px] font-bold text-[#101828]">
                        {reviewer}
                      </p>
                      {review.productTitle ? (
                        <p className="mt-0.5 truncate text-[12px] text-[#667187]">
                          on {review.productTitle}
                        </p>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}

export function HomeSections() {
  return (
    <WishlistProvider>
      <HomeSectionsContent />
    </WishlistProvider>
  )
}
