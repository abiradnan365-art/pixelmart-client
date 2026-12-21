import type { Metadata } from "next"

import { ProductDetails } from "@/components/product-details"

export const metadata: Metadata = {
  title: "Product Details — PixelMart",
  description:
    "View product details, pricing, seller information, and related digital assets on PixelMart.",
}

export default async function ProductDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ canceled?: string }>
}) {
  const { id } = await params
  const resolvedSearchParams = await searchParams
  const canceled = resolvedSearchParams?.canceled === "1"

  return (
    <main className="relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#fbfcff]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[340px] bg-[linear-gradient(180deg,#f5f6fc_0%,rgba(248,249,253,0)_100%)]"
      />
      <div className="mx-auto w-full max-w-[1264px] px-5 py-10 sm:px-8 sm:py-12 lg:px-6">
        <ProductDetails productId={id} initialCanceled={canceled} />
      </div>
    </main>
  )
}
