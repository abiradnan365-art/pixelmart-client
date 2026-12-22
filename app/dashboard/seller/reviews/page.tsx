import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { SellerReviewsTable } from "@/components/dashboard/seller-reviews-table"

export default function SellerReviewsPage() {
  return (
    <DashboardSectionPage path="/dashboard/seller/reviews">
      <SellerReviewsTable />
    </DashboardSectionPage>
  )
}
