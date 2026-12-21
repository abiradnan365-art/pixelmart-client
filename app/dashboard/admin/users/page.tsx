import { AdminUsersTable } from "@/components/dashboard/admin-users-table"
import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"

export default function AdminUsersPage() {
  return (
    <DashboardSectionPage path="/dashboard/admin/users">
      <AdminUsersTable />
    </DashboardSectionPage>
  )
}
