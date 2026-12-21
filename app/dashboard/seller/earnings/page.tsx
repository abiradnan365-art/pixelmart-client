import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { SellerEarningsOverview } from "@/components/dashboard/seller-earnings-overview"

export default function SellerEarningsPage() {
  return (
    <DashboardSectionPage path="/dashboard/seller/earnings">
      <SellerEarningsOverview />
    </DashboardSectionPage>
  )
}
