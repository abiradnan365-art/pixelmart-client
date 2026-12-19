import type { Metadata } from "next"

import { AddProductForm } from "@/components/dashboard/add-product-form"

export const metadata: Metadata = {
  title: "Add Product — PixelMart",
  description: "Add a new digital product to your PixelMart seller storefront.",
}

export default function AddProductPage() {
  return <AddProductForm />
}
