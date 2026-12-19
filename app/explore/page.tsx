import type { Metadata } from "next"

import { ExploreProducts } from "@/components/explore-products"

export const metadata: Metadata = {
  title: "Explore Products — PixelMart",
  description:
    "Browse approved templates, UI kits, graphics, source code, and e-books from PixelMart sellers.",
}

export default function ExplorePage() {
  return (
    <main className="relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#fbfcff]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[340px] bg-[linear-gradient(180deg,#f5f6fc_0%,rgba(248,249,253,0)_100%)]"
      />
      <div className="mx-auto w-full max-w-[1264px] px-5 py-10 sm:px-8 sm:py-12 lg:px-6">
        <ExploreProducts />
      </div>
    </main>
  )
}
