import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { AdminSellerApplicationsTable } from "@/components/dashboard/admin-seller-applications-table"

export default function AdminSellersPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/sellers">
      <AdminSellerApplicationsTable />
    </DashboardSectionPage>
  )
}
