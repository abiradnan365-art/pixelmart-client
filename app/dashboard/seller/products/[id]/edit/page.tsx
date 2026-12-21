import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { EditProductForm } from "@/components/dashboard/edit-product-form"
import { Button } from "@/components/ui/button"

export default async function EditSellerProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <section className="flex w-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Dashboard · Seller
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]">
            Edit Product
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            Update your digital product listing. Editing an approved product
            sends it back to pending approval.
          </p>
        </div>
        <Button
          render={<Link href="/dashboard/seller/products" />}
          nativeButton={false}
          variant="outline"
          className="mt-1 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Products
        </Button>
      </div>

      <div className="mt-7 max-w-3xl">
        <EditProductForm productId={id} />
      </div>
    </section>
  )
}
