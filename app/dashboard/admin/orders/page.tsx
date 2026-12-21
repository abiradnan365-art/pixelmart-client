import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { AdminOrdersTable } from "@/components/dashboard/admin-orders-table"

export default function AdminOrdersPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/orders">
      <AdminOrdersTable />
    </DashboardSectionPage>
  )
}
