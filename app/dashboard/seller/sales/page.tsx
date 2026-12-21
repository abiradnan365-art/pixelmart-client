import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { SellerSalesList } from "@/components/dashboard/seller-sales-list"

export default function SellerSalesPage() {
  return (
    <DashboardSectionPage path="/dashboard/seller/sales">
      <SellerSalesList />
    </DashboardSectionPage>
  )
}
