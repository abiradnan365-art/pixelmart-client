"use client"

import { Heart, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { useWishlist } from "@/components/wishlist-provider"
import { Button } from "@/components/ui/button"

export function WishlistButton({
  productId,
  productTitle,
  labeled = false,
  className,
}: {
  productId: string
  productTitle?: string
  labeled?: boolean
  className?: string
}) {
  const { wishlistIds, toggleWishlist, pendingIds, isLoading } = useWishlist()

  const normalizedId = productId.trim()
  const isWishlisted =
    Boolean(normalizedId) && wishlistIds.includes(normalizedId)
  const isPending =
    Boolean(normalizedId) && pendingIds.includes(normalizedId)
  const title = productTitle?.trim() || "this product"
  const ariaLabel = isWishlisted
    ? `Remove ${title} from wishlist`
    : `Add ${title} to wishlist`

  return (
    <Button
      type="button"
      variant="outline"
      size={labeled ? "lg" : "icon"}
      aria-label={labeled ? undefined : ariaLabel}
      aria-pressed={isWishlisted}
      title={labeled ? undefined : ariaLabel}
      disabled={!normalizedId || isLoading || isPending}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void toggleWishlist(normalizedId)
      }}
      className={cn(
        "rounded-full border-[#e6e1ff] bg-white/95 text-[#667187] shadow-[0_4px_10px_-6px_rgba(15,23,42,0.28)] backdrop-blur-sm transition-colors hover:border-[#fecdd3] hover:bg-white hover:text-rose-600 disabled:opacity-70",
        isWishlisted &&
          "border-rose-200 bg-rose-50 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700",
        labeled &&
          "h-11 w-full gap-2 rounded-xl px-4 text-[13.5px] font-bold shadow-none",
        className,
      )}
    >
      {isPending ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <Heart
          aria-hidden="true"
          className={cn("size-4", isWishlisted && "fill-current")}
        />
      )}
      {labeled ? (
        <span>
          {isPending
            ? "Updating wishlist…"
            : isWishlisted
              ? "Saved to Wishlist"
              : "Add to Wishlist"}
        </span>
      ) : null}
    </Button>
  )
}
