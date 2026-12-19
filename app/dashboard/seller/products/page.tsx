import Link from "next/link"
import { Plus } from "lucide-react"

import { DashboardSectionPage } from "@/components/dashboard/dashboard-section-page"
import { SellerProductsList } from "@/components/dashboard/seller-products-list"
import { Button } from "@/components/ui/button"

export default function SellerProductsPage() {
  return (
    <DashboardSectionPage
      path="/dashboard/seller/products"
      action={
        <Button
          render={<Link href="/dashboard/seller/products/add" />}
          nativeButton={false}
          className="h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9]"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Product
        </Button>
      }
    >
      <SellerProductsList />
    </DashboardSectionPage>
  )
}
