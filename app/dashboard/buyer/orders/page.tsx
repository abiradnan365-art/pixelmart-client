import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { BuyerOrdersList } from "@/components/dashboard/buyer-orders-list"

export default function BuyerOrdersPage() {
  return (
    <DashboardSectionPage path="/dashboard/buyer/orders">
      <BuyerOrdersList />
    </DashboardSectionPage>
  )
}
