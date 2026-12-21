import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { AdminPaymentsTable } from "@/components/dashboard/admin-payments-table"

export default function AdminPaymentsPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/payments">
      <AdminPaymentsTable />
    </DashboardSectionPage>
  )
}
