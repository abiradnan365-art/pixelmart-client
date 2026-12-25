"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  PackageOpen,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Star,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { WishlistButton } from "@/components/wishlist-button"
import { WishlistProvider } from "@/components/wishlist-provider"
import { Skeleton } from "@/components/ui/skeleton"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

const DEFAULT_PAGE_SIZE = 9
const MAX_PAGE_SIZE = 100
const ALL_CATEGORIES = "all"
const ANY_RATING = "any"
const SKELETON_CARD_COUNT = 6

const PRODUCT_CATEGORIES = [
  "UI Kits",
  "Templates",
  "Graphics",
  "E-books",
  "Source Code",
] as const

type ProductSort = "newest" | "price-low" | "price-high" | "popular"

type ExploreQuery = {
  search: string
  category: string
  sort: ProductSort
  minPrice: string
  maxPrice: string
  minRating: string
  page: number
  limit: number
}

export type ExploreProduct = {
  _id?: string
  title?: string
  category?: string
  price?: number | string
  image?: string
  sellerName?: string
  rating?: number | string
  totalSales?: number | string
}

type ProductsResponse = {
  data: ExploreProduct[]
  total: number
  totalPages: number
}

const CATEGORY_OPTIONS = [
  { label: "All categories", value: ALL_CATEGORIES },
  ...PRODUCT_CATEGORIES.map((category) => ({
    label: category,
    value: category,
  })),
]

const SORT_OPTIONS: readonly { label: string; value: ProductSort }[] = [
  { label: "Newest first", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Most popular", value: "popular" },
]

const MIN_RATING_OPTIONS: readonly { label: string; value: string }[] = [
  { label: "Any rating", value: ANY_RATING },
  { label: "1+ stars", value: "1" },
  { label: "2+ stars", value: "2" },
  { label: "3+ stars", value: "3" },
  { label: "4+ stars", value: "4" },
  { label: "4.5+ stars", value: "4.5" },
  { label: "5 stars", value: "5" },
]

function normalizeCategory(value: string | null | undefined) {
  const trimmed = value?.trim() ?? ""

  if (!trimmed || trimmed.toLowerCase() === ALL_CATEGORIES) {
    return ALL_CATEGORIES
  }

  return (
    PRODUCT_CATEGORIES.find(
      (category) => category.toLowerCase() === trimmed.toLowerCase()
    ) ?? ALL_CATEGORIES
  )
}

function normalizeSort(value: string | null | undefined): ProductSort {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as ProductSort)
    : "newest"
}

function normalizePriceFilter(value: string | null | undefined) {
  const trimmed = value?.trim() ?? ""
  if (!trimmed) return ""

  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed) || parsed < 0) return ""

  return String(parsed)
}

function normalizeMinRating(value: string | null | undefined) {
  const trimmed = value?.trim() ?? ""
  if (!trimmed || trimmed.toLowerCase() === ANY_RATING) return ANY_RATING

  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 5) {
    return ANY_RATING
  }

  return String(parsed)
}

function parsePositiveInteger(value: string | null, fallback: number) {
  if (!value) return fallback

  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return fallback

  const parsed = Number.parseInt(trimmed, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function parseExploreQuery(searchParams: {
  get(name: string): string | null
}): ExploreQuery {
  return {
    search: (searchParams.get("search") ?? "").trim(),
    category: normalizeCategory(searchParams.get("category")),
    sort: normalizeSort(searchParams.get("sort")),
    minPrice: normalizePriceFilter(searchParams.get("minPrice")),
    maxPrice: normalizePriceFilter(searchParams.get("maxPrice")),
    minRating: normalizeMinRating(searchParams.get("minRating")),
    page: parsePositiveInteger(searchParams.get("page"), 1),
    limit: Math.min(
      parsePositiveInteger(searchParams.get("limit"), DEFAULT_PAGE_SIZE),
      MAX_PAGE_SIZE
    ),
  }
}

function buildExploreQueryString(query: ExploreQuery) {
  const params = new URLSearchParams()
  const search = query.search.trim()

  if (search) params.set("search", search)
  if (query.category !== ALL_CATEGORIES) {
    params.set("category", query.category)
  }
  if (query.sort !== "newest") params.set("sort", query.sort)
  if (query.minPrice) params.set("minPrice", query.minPrice)
  if (query.maxPrice) params.set("maxPrice", query.maxPrice)
  if (query.minRating !== ANY_RATING) {
    params.set("minRating", query.minRating)
  }
  if (query.page > 1) params.set("page", String(query.page))
  if (query.limit !== DEFAULT_PAGE_SIZE) {
    params.set("limit", String(query.limit))
  }

  return params.toString()
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat("en-US")

const fieldClassName =
  "h-11 rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 md:text-sm"

const selectTriggerClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 data-placeholder:text-[#9aa3b5]"

const labelClassName =
  "text-[11.5px] leading-4 font-bold tracking-[0.04em] text-[#5c667a]"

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

function ExploreSkeleton() {
  return (
    <div role="status" aria-label="Loading products">
      <span className="sr-only">Loading products…</span>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
          <Card
            key={index}
            className="overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none bg-[#eef0f8]" />
            <div className="space-y-3 p-4">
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
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ExploreErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <Card className="border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[320px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-red-100 text-red-600">
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-5 text-[18px] font-bold tracking-[-0.02em] text-[#1c2638]">
          Could not load products
        </h2>
        <p
          role="alert"
          className="mt-2 max-w-md text-[13px] leading-6 text-red-700"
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

function ExploreEmptyState({
  hasActiveFilters,
  onClearFilters,
}: {
  hasActiveFilters: boolean
  onClearFilters: () => void
}) {
  const Icon = hasActiveFilters ? SearchX : PackageOpen

  return (
    <Card className="border border-dashed border-[#dcd5fb] bg-white/70 py-0 shadow-none ring-0">
      <CardContent className="flex min-h-[340px] flex-col items-center justify-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
          <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
        </span>
        <h2 className="mt-5 text-[18px] font-bold tracking-[-0.02em] text-[#1c2638]">
          {hasActiveFilters
            ? "No products match your filters"
            : "No approved products yet"}
        </h2>
        <p className="mt-2 max-w-md text-[13px] leading-6 text-[#7c8597]">
          {hasActiveFilters
            ? "Try a different search term or category, or clear your filters to browse every approved product."
            : "Approved products from PixelMart sellers will appear here as soon as they are available."}
        </p>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="mt-5 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Clear filters
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function ProductCard({ product }: { product: ExploreProduct }) {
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
    <article className="relative h-full">
      <Link
        href={`/products/${encodeURIComponent(productId)}`}
        prefetch={false}
        className="group block h-full rounded-[18px] outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/35 focus-visible:ring-offset-3"
      >
        <Card className="flex h-full flex-col overflow-hidden rounded-[18px] border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_34px_-28px_rgba(15,23,42,0.38)] ring-0 transition-[transform,border-color,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:border-[#d8d2fa] group-hover:shadow-[0_24px_42px_-26px_rgba(91,61,242,0.38)]">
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
            <h2 className="line-clamp-2 text-[15px] leading-[1.38] font-bold tracking-[-0.015em] text-[#101828] transition-colors duration-200 group-hover:text-[#4f32e9]">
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
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-[#cbd3e1]"
              />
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
                <p className="mt-1 text-[17px] leading-none font-extrabold tracking-[-0.02em] text-[#101828] tabular-nums">
                  {formatPrice(product.price)}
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
          </CardContent>
        </Card>
      </Link>

      <WishlistButton
        productId={productId}
        productTitle={title}
        className="absolute top-3 right-3 z-10"
      />
    </article>
  )
}

function ExploreProductsContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [query, setQuery] = useState<ExploreQuery>(() =>
    parseExploreQuery(searchParams)
  )
  const [searchInput, setSearchInput] = useState(query.search)
  const [minPriceInput, setMinPriceInput] = useState(query.minPrice)
  const [maxPriceInput, setMaxPriceInput] = useState(query.maxPrice)
  const [reloadKey, setReloadKey] = useState(0)
  const { search, category, sort, minPrice, maxPrice, minRating, page, limit } =
    query

  const [products, setProducts] = useState<ExploreProduct[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const nextQueryString = buildExploreQueryString(query)
    if (nextQueryString === searchParams.toString()) return

    router.replace(
      nextQueryString ? `${pathname}?${nextQueryString}` : pathname,
      { scroll: false }
    )
  }, [pathname, query, router, searchParams])

  useEffect(() => {
    const normalizedSearch = searchInput.trim()
    if (normalizedSearch === search) return

    const timer = window.setTimeout(() => {
      setQuery((current) => ({
        ...current,
        search: normalizedSearch,
        page: 1,
      }))
    }, 350)

    return () => window.clearTimeout(timer)
  }, [searchInput, search])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      setIsLoading(true)
      setError("")

      try {
        const params = new URLSearchParams()
        if (search) params.set("search", search)
        if (category !== ALL_CATEGORIES) params.set("category", category)
        if (minPrice) params.set("minPrice", minPrice)
        if (maxPrice) params.set("maxPrice", maxPrice)
        if (minRating !== ANY_RATING) params.set("minRating", minRating)
        params.set("sort", sort)
        params.set("page", String(page))
        params.set("limit", String(limit))

        const response = await fetch(
          `${API_BASE_URL}/api/products?${params.toString()}`,
          { signal: controller.signal }
        )
        const data = (await response.json().catch(() => null)) as
          (Partial<ProductsResponse> & { message?: string }) | null

        if (!response.ok) {
          throw new Error(
            data?.message || `Could not load products (${response.status}).`
          )
        }

        if (
          !data ||
          !Array.isArray(data.data) ||
          typeof data.total !== "number" ||
          typeof data.totalPages !== "number"
        ) {
          throw new Error(
            "The server returned an unexpected products response."
          )
        }

        setProducts(data.data)
        setTotal(data.total)
        setTotalPages(data.totalPages)
      } catch (loadError) {
        if (controller.signal.aborted) return
        setProducts([])
        setTotal(0)
        setTotalPages(0)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load products. Please try again."
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadProducts()

    return () => controller.abort()
  }, [
    search,
    category,
    sort,
    minPrice,
    maxPrice,
    minRating,
    page,
    limit,
    reloadKey,
  ])

  const hasActiveFilters = Boolean(
    search ||
    category !== ALL_CATEGORIES ||
    minPrice ||
    maxPrice ||
    minRating !== ANY_RATING
  )
  const hasActiveControls = hasActiveFilters || sort !== "newest"
  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1
  const showingEnd = Math.min(page * limit, total)

  function handleCategoryChange(value: string | null) {
    const nextCategory = normalizeCategory(value)

    setQuery((current) => ({
      ...current,
      category: nextCategory,
      page: 1,
    }))
  }

  function handleSortChange(value: string | null) {
    const nextSort = normalizeSort(value)

    setQuery((current) => ({
      ...current,
      sort: nextSort,
      page: 1,
    }))
  }

  function handleMinPriceChange(value: string) {
    setMinPriceInput(value)
    const nextMinPrice = normalizePriceFilter(value)

    setQuery((current) => ({
      ...current,
      minPrice: nextMinPrice,
      page: 1,
    }))
  }

  function handleMaxPriceChange(value: string) {
    setMaxPriceInput(value)
    const nextMaxPrice = normalizePriceFilter(value)

    setQuery((current) => ({
      ...current,
      maxPrice: nextMaxPrice,
      page: 1,
    }))
  }

  function handleMinRatingChange(value: string | null) {
    const nextMinRating = normalizeMinRating(value)

    setQuery((current) => ({
      ...current,
      minRating: nextMinRating,
      page: 1,
    }))
  }

  function clearSearch() {
    setSearchInput("")
    setQuery((current) => ({
      ...current,
      search: "",
      page: 1,
    }))
  }

  function clearFilters() {
    setSearchInput("")
    setMinPriceInput("")
    setMaxPriceInput("")
    setQuery((current) => ({
      ...current,
      search: "",
      category: ALL_CATEGORIES,
      sort: "newest",
      minPrice: "",
      maxPrice: "",
      minRating: ANY_RATING,
      page: 1,
    }))
  }

  const minRatingOptions =
    minRating === ANY_RATING ||
    MIN_RATING_OPTIONS.some((option) => option.value === minRating)
      ? MIN_RATING_OPTIONS
      : [
          ...MIN_RATING_OPTIONS,
          { label: `${minRating}+ stars`, value: minRating },
        ].sort((a, b) => {
          if (a.value === ANY_RATING) return -1
          if (b.value === ANY_RATING) return 1
          return Number(a.value) - Number(b.value)
        })

  return (
    <section aria-labelledby="explore-heading">
      <div className="max-w-3xl">
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
          Marketplace
        </p>
        <h1
          id="explore-heading"
          className="mt-2 text-[32px] leading-[1.05] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[40px]"
        >
          Explore <span className="text-[#5b3df2]">Products</span>
        </h1>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-6 text-[#667187] sm:text-[14.5px]">
          Discover approved templates, UI kits, graphics, source code, and
          e-books created by independent sellers on PixelMart.
        </p>
      </div>

      <Card className="mt-7 border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
        <CardContent className="p-4 sm:p-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="explore-search" className={labelClassName}>
                Search products
              </Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7d8799]"
                  strokeWidth={2}
                />
                <Input
                  id="explore-search"
                  name="search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search templates, UI kits, source code..."
                  autoComplete="off"
                  className={cn(
                    fieldClassName,
                    "pr-10 pl-10 [&::-webkit-search-cancel-button]:appearance-none"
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
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <div className="space-y-2">
                <Label htmlFor="explore-category" className={labelClassName}>
                  Category
                </Label>
                <Select
                  items={CATEGORY_OPTIONS}
                  value={category}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger
                    id="explore-category"
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
                    {CATEGORY_OPTIONS.map((option) => (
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="explore-sort" className={labelClassName}>
                  Sort by
                </Label>
                <Select
                  items={SORT_OPTIONS}
                  value={sort}
                  onValueChange={handleSortChange}
                >
                  <SelectTrigger
                    id="explore-sort"
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder="Newest first" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
                    {SORT_OPTIONS.map((option) => (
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="explore-min-price" className={labelClassName}>
                  Min price
                </Label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[13px] font-semibold text-[#8b94a7]"
                  >
                    $
                  </span>
                  <Input
                    id="explore-min-price"
                    name="minPrice"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={minPriceInput}
                    onChange={(event) =>
                      handleMinPriceChange(event.target.value)
                    }
                    placeholder="0.00"
                    className={cn(
                      fieldClassName,
                      "[appearance:textfield] pl-7 tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="explore-max-price" className={labelClassName}>
                  Max price
                </Label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[13px] font-semibold text-[#8b94a7]"
                  >
                    $
                  </span>
                  <Input
                    id="explore-max-price"
                    name="maxPrice"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={maxPriceInput}
                    onChange={(event) =>
                      handleMaxPriceChange(event.target.value)
                    }
                    placeholder="No max"
                    className={cn(
                      fieldClassName,
                      "[appearance:textfield] pl-7 tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="explore-min-rating" className={labelClassName}>
                  Minimum rating
                </Label>
                <Select
                  items={minRatingOptions}
                  value={minRating}
                  onValueChange={handleMinRatingChange}
                >
                  <SelectTrigger
                    id="explore-min-rating"
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder="Any rating" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
                    {minRatingOptions.map((option) => (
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
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div
        aria-live="polite"
        className="mt-6 flex min-h-8 flex-wrap items-center justify-between gap-2.5"
      >
        {isLoading ? (
          <p className="text-[12.5px] font-medium text-[#667187]">
            Loading products…
          </p>
        ) : error ? (
          <p className="text-[12.5px] font-medium text-[#b42318]">
            Unable to load products.
          </p>
        ) : (
          <p className="text-[12.5px] font-medium text-[#667187]">
            {total === 0
              ? "No products found."
              : `Showing ${showingStart}–${showingEnd} of ${total} ${
                  total === 1 ? "product" : "products"
                }`}
          </p>
        )}

        {hasActiveControls && !isLoading && !error ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-[#5b3df2] hover:bg-[#f1eeff] hover:text-[#4f32e9]"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Clear filters
          </Button>
        ) : null}
      </div>

      <div className="mt-4">
        {error ? (
          <ExploreErrorState
            message={error}
            onRetry={() => setReloadKey((current) => current + 1)}
          />
        ) : isLoading ? (
          <ExploreSkeleton />
        ) : products.length === 0 ? (
          <ExploreEmptyState
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={String(product._id ?? product.title)}
                  product={product}
                />
              ))}
            </div>

            <nav
              aria-label="Product pagination"
              className="mt-9 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#e8ebf5] bg-white px-4 py-3 shadow-[0_14px_32px_-28px_rgba(15,23,42,0.4)] sm:flex-row sm:px-5"
            >
              <p className="text-[12px] font-medium text-[#667187]">
                Page <span className="font-bold text-[#1c2638]">{page}</span> of{" "}
                <span className="font-bold text-[#1c2638]">
                  {Math.max(totalPages, 1)}
                </span>
              </p>

              <div className="flex w-full items-center gap-2.5 sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading || page <= 1}
                  onClick={() =>
                    setQuery((current) => ({
                      ...current,
                      page: Math.max(1, current.page - 1),
                    }))
                  }
                  className="h-10 flex-1 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#344054] hover:bg-[#f7f8fc] hover:text-[#1c2638] sm:flex-none"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading || page >= totalPages}
                  onClick={() =>
                    setQuery((current) => ({
                      ...current,
                      page: Math.min(totalPages, current.page + 1),
                    }))
                  }
                  className="h-10 flex-1 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#344054] hover:bg-[#f7f8fc] hover:text-[#1c2638] sm:flex-none"
                >
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </nav>
          </>
        )}
      </div>
    </section>
  )
}

function ExploreProductsFallback() {
  return (
    <section aria-busy="true" aria-label="Loading Explore Products">
      <div className="max-w-3xl">
        <Skeleton className="h-2.5 w-24 rounded-md bg-[#e7eaf3]" />
        <Skeleton className="mt-3 h-10 w-[300px] max-w-full rounded-lg bg-[#e7eaf3]" />
        <div className="mt-4 space-y-2">
          <Skeleton className="h-3.5 w-full max-w-xl rounded-md bg-[#edf0f7]" />
          <Skeleton className="h-3.5 w-3/4 max-w-md rounded-md bg-[#edf0f7]" />
        </div>
      </div>

      <Card className="mt-7 border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
        <CardContent className="p-4 sm:p-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-2.5 w-24 bg-[#edf0f7]" />
              <Skeleton className="h-11 w-full rounded-xl bg-[#eef0f8]" />
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-2.5 w-16 bg-[#edf0f7]" />
                  <Skeleton className="h-11 w-full rounded-xl bg-[#eef0f8]" />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex min-h-8 items-center">
        <Skeleton className="h-3.5 w-40 bg-[#edf0f7]" />
      </div>
      <div className="mt-4">
        <ExploreSkeleton />
      </div>
    </section>
  )
}

export function ExploreProducts() {
  return (
    <WishlistProvider>
      <Suspense fallback={<ExploreProductsFallback />}>
        <ExploreProductsContent />
      </Suspense>
    </WishlistProvider>
  )
}
