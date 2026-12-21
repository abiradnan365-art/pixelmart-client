import { AdminReviewsTable } from "@/components/dashboard/admin-reviews-table"
import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"

export default function AdminReviewsPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/reviews">
      <AdminReviewsTable />
    </DashboardSectionPage>
  )
}
