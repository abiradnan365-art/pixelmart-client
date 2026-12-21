import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { BuyerWishlist } from "@/components/dashboard/buyer-wishlist"
import { WishlistProvider } from "@/components/wishlist-provider"

export default function BuyerWishlistPage() {
  return (
    <DashboardSectionPage path="/dashboard/buyer/wishlist">
      <WishlistProvider>
        <BuyerWishlist />
      </WishlistProvider>
    </DashboardSectionPage>
  )
}
