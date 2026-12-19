import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { AdminProductsTable } from "@/components/dashboard/admin-products-table"

export default function AdminProductsPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/products">
      <AdminProductsTable />
    </DashboardSectionPage>
  )
}
