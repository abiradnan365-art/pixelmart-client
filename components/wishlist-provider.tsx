"use client"

import { useRouter } from "next/navigation"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

export type WishlistProduct = {
  _id?: string
  title?: string
  category?: string
  price?: number | string
  image?: string
  rating?: number | string
  totalSales?: number | string
  sellerName?: string
}

type WishlistRole = "buyer" | "seller" | "admin"

type WishlistState = {
  email: string
  products: WishlistProduct[]
  ids: string[]
  loading: boolean
  error: string
}

type WishlistContextValue = {
  sessionPending: boolean
  isBuyer: boolean
  role: WishlistRole
  products: WishlistProduct[]
  wishlistIds: string[]
  isLoading: boolean
  error: string
  pendingIds: string[]
  toggleWishlist: (productId: string) => Promise<void>
  refreshWishlist: () => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function useWishlist() {
  const context = useContext(WishlistContext)

  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider.")
  }

  return context
}

function resolveWishlistRole(role: unknown): WishlistRole {
  const normalized = typeof role === "string" ? role.trim().toLowerCase() : ""
  if (normalized === "seller" || normalized === "admin") return normalized
  return "buyer"
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const sessionUser = session?.user as
    | { email?: string | null; role?: string | null }
    | undefined
  const role = resolveWishlistRole(sessionUser?.role)
  const buyerEmail = sessionUser?.email?.trim().toLowerCase() || ""
  const isGuest = !isSessionPending && !sessionUser
  const isBuyer =
    !isSessionPending &&
    Boolean(sessionUser) &&
    role === "buyer" &&
    Boolean(buyerEmail)

  const [wishlistState, setWishlistState] = useState<WishlistState>({
    email: "",
    products: [],
    ids: [],
    loading: false,
    error: "",
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingIds, setPendingIds] = useState<string[]>([])

  const hasWishlistForCurrentBuyer =
    isBuyer && wishlistState.email === buyerEmail
  const products = useMemo(
    () => (hasWishlistForCurrentBuyer ? wishlistState.products : []),
    [hasWishlistForCurrentBuyer, wishlistState.products],
  )
  const wishlistIds = useMemo(
    () => (hasWishlistForCurrentBuyer ? wishlistState.ids : []),
    [hasWishlistForCurrentBuyer, wishlistState.ids],
  )
  const error = hasWishlistForCurrentBuyer ? wishlistState.error : ""
  const isLoadingWishlist =
    isBuyer &&
    (!hasWishlistForCurrentBuyer || wishlistState.loading)

  useEffect(() => {
    if (isSessionPending || !isBuyer || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadWishlist() {
      setWishlistState({
        email: buyerEmail,
        products: [],
        ids: [],
        loading: true,
        error: "",
      })

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/wishlist/mine?email=${encodeURIComponent(buyerEmail)}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = (await response.json().catch(() => null)) as
          | (WishlistProduct[] & { message?: string })
          | { message?: string }
          | null

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load your wishlist (${response.status}).`,
          )
        }

        if (!active) return
        const wishlistProducts = Array.isArray(payload)
          ? (payload as WishlistProduct[])
          : []
        setWishlistState({
          email: buyerEmail,
          products: wishlistProducts,
          ids: wishlistProducts
            .map((product) => String(product._id ?? ""))
            .filter(Boolean),
          loading: false,
          error: "",
        })
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setWishlistState({
          email: buyerEmail,
          products: [],
          ids: [],
          loading: false,
          error:
            loadError instanceof Error
              ? loadError.message
              : "Could not load your wishlist. Please try again.",
        })
      }
    }

    void loadWishlist()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isBuyer, isSessionPending, reloadKey])

  const refreshWishlist = useCallback(() => {
    setReloadKey((current) => current + 1)
  }, [])

  const toggleWishlist = useCallback(
    async (rawProductId: string) => {
      const productId = rawProductId.trim()
      if (!productId || isSessionPending) return

      if (isGuest) {
        toast.error(
          "Please log in as a buyer to save products to your wishlist.",
          { id: "wishlist-error" },
        )
        router.push("/login")
        return
      }

      if (role === "seller" || role === "admin") {
        toast.error(
          `Wishlist is for buyers. ${role === "admin" ? "Admin" : "Seller"} accounts cannot save products.`,
          { id: "wishlist-error" },
        )
        return
      }

      if (!isBuyer || !buyerEmail) return
      if (pendingIds.includes(productId)) return

      setPendingIds((current) =>
        current.includes(productId) ? current : [...current, productId],
      )

      try {
        const response = await apiFetch(`${API_BASE_URL}/api/wishlist/toggle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: buyerEmail, productId }),
        })
        const payload = (await response.json().catch(() => null)) as
          | { wishlisted?: boolean; wishlist?: unknown; message?: string }
          | null

        if (
          !response.ok ||
          !payload ||
          typeof payload.wishlisted !== "boolean"
        ) {
          throw new Error(
            payload?.message ||
              "Could not update your wishlist. Please try again.",
          )
        }

        const nextIds = Array.isArray(payload.wishlist)
          ? payload.wishlist.map((id) => String(id))
          : []

        setWishlistState((current) => ({
          ...current,
          email: buyerEmail,
          ids: nextIds,
          products: payload.wishlisted
            ? current.products
            : current.products.filter(
                (product) => String(product._id ?? "") !== productId,
              ),
        }))

        toast.success(
          payload.wishlisted
            ? "Saved to your wishlist."
            : "Removed from your wishlist.",
        )
      } catch (toggleError) {
        toast.error(
          toggleError instanceof Error
            ? toggleError.message
            : "Could not update your wishlist. Please try again.",
          { id: "wishlist-error" },
        )
      } finally {
        setPendingIds((current) =>
          current.filter((id) => id !== productId),
        )
      }
    },
    [
      buyerEmail,
      isBuyer,
      isGuest,
      isSessionPending,
      pendingIds,
      role,
      router,
    ],
  )

  const value = useMemo<WishlistContextValue>(
    () => ({
      sessionPending: isSessionPending,
      isBuyer,
      role,
      products,
      wishlistIds,
      isLoading: isSessionPending || isLoadingWishlist,
      error,
      pendingIds,
      toggleWishlist,
      refreshWishlist,
    }),
    [
      error,
      isBuyer,
      isLoadingWishlist,
      isSessionPending,
      pendingIds,
      products,
      refreshWishlist,
      role,
      toggleWishlist,
      wishlistIds,
    ],
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}
