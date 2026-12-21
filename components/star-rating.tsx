import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

export function StarRating({
  value,
  size = "md",
  className,
}: {
  value: number
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const clamped = Math.min(
    5,
    Math.max(0, Number.isFinite(value) ? value : 0),
  )
  const filledStars = Math.round(clamped)

  return (
    <span
      role="img"
      aria-label={`Rated ${clamped.toFixed(1)} out of 5 stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            size === "sm" ? "size-3.5" : size === "lg" ? "size-5" : "size-4",
            star <= filledStars
              ? "fill-[#f59e0b] text-[#f59e0b]"
              : "fill-transparent text-[#d5d9e2]",
          )}
        />
      ))}
    </span>
  )
}
