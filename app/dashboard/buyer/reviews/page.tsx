import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { BuyerReviewsList } from "@/components/dashboard/buyer-reviews-list"

export default function BuyerReviewsPage() {
  return (
    <DashboardSectionPage path="/dashboard/buyer/reviews">
      <BuyerReviewsList />
    </DashboardSectionPage>
  )
}
