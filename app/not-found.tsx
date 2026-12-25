import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, HelpCircle, Search } from "lucide-react"

import {
  StaticPageShell,
  primaryLinkClassName,
  secondaryLinkClassName,
} from "@/components/static-page"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Page Not Found — PixelMart",
  description:
    "The page you were looking for could not be found. Return to the PixelMart homepage or explore digital products.",
}

export default function NotFound() {
  return (
    <StaticPageShell>
      <section className="mx-auto flex min-h-[62svh] w-full max-w-[1160px] items-center px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
        <Card className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-[26px] border border-[#e8ebf5] bg-white py-0 text-center shadow-[0_28px_60px_-38px_rgba(15,23,42,0.45)] ring-0">
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-[linear-gradient(90deg,#5b3df2_0%,#8b5cf6_52%,#c4b5fd_100%)]"
          />
          <CardContent className="px-6 py-12 sm:px-12 sm:py-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e2e6f3] bg-[#fafaff] px-3 py-1.5 text-[11.5px] leading-none font-bold tracking-[0.12em] text-[#5b3df2] uppercase">
              <Search aria-hidden="true" className="size-3.5" strokeWidth={2} />
              Error 404
            </span>

            <p
              aria-hidden="true"
              className="mt-6 bg-[linear-gradient(135deg,#5b3df2_0%,#8c6df7_52%,#c4b0ff_100%)] bg-clip-text text-[88px] leading-none font-extrabold tracking-[-0.07em] text-transparent sm:text-[116px]"
            >
              404
            </p>

            <h1 className="mt-5 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#0f172a] sm:text-[32px]">
              This page went missing from the marketplace.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-7 text-[#55617a]">
              The link may be broken, the page may have moved, or the product
              you were looking for is no longer available. Let&apos;s get you
              back to something useful.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/" className={primaryLinkClassName}>
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back to Home
              </Link>
              <Link href="/explore" className={secondaryLinkClassName}>
                <Search aria-hidden="true" className="size-4" />
                Explore Products
              </Link>
            </div>

            <p className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[12.5px] leading-6 text-[#7b869a]">
              <HelpCircle
                aria-hidden="true"
                className="size-3.5 text-[#8892a6]"
                strokeWidth={1.9}
              />
              Need a hand? Visit the{" "}
              <Link
                href="/faq"
                className="rounded-sm font-semibold text-[#5b3df2] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2"
              >
                FAQ
              </Link>{" "}
              or{" "}
              <Link
                href="/contact"
                className="rounded-sm font-semibold text-[#5b3df2] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2"
              >
                contact support.
              </Link>
            </p>
          </CardContent>
        </Card>
      </section>
    </StaticPageShell>
  )
}
