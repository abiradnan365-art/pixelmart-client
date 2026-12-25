import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  HelpCircle,
  Mail,
  Search,
  Sparkles,
  Store,
  Users,
} from "lucide-react"

import { FaqAccordion } from "@/components/faq-accordion"
import {
  PageHero,
  StaticPageShell,
  primaryLinkClassName,
} from "@/components/static-page"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "FAQ — PixelMart",
  description:
    "Answers to common questions about buying, downloading, selling, commission, product approval, refunds, AI Finder, and account roles on PixelMart.",
}

const destinations = [
  {
    label: "Explore Products",
    description: "Search, filter, and sort approved digital products.",
    href: "/explore",
    icon: Search,
  },
  {
    label: "Become a Seller",
    description: "Apply to open your storefront and keep 90% of paid sales.",
    href: "/become-seller",
    icon: Store,
  },
  {
    label: "AI Finder",
    description: "Let Gemini suggest products from the PixelMart catalog.",
    href: "/ai-finder",
    icon: Sparkles,
  },
  {
    label: "About PixelMart",
    description: "See how buying, selling, and moderation work.",
    href: "/about",
    icon: Users,
  },
] as const

export default function FaqPage() {
  return (
    <StaticPageShell>
      <PageHero
        eyebrow="Help center"
        title="Frequently asked questions"
        description="Straight answers about buying, downloading, selling, commission, approvals, refunds, AI Finder, and account roles on PixelMart."
      />

      <section className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14 lg:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start lg:gap-8">
          <div>
            <div className="mb-4 flex items-center gap-2.5 px-1 text-[12.5px] font-semibold text-[#667187]">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#f1eeff] text-[#5b3df2]">
                <HelpCircle
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={2}
                />
              </span>
              11 answers covering buying, selling, payments, and your account
            </div>

            <Card className="rounded-[24px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-36px_rgba(15,23,42,0.4)] ring-0">
              <CardContent className="p-1.5 sm:p-3">
                <FaqAccordion />
              </CardContent>
            </Card>

            <p className="mt-4 px-1 text-[12.5px] leading-6 text-[#7b869a]">
              Product approval, refunds, and seller payouts can depend on the
              specific listing or order. For those cases, contact support with
              the details so the team can check.
            </p>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="rounded-[20px] border border-[#e2dcfb] bg-[linear-gradient(145deg,#f7f5ff_0%,#ffffff_100%)] py-0 shadow-none ring-0">
              <CardContent className="p-5 sm:p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-white text-[#5b3df2] shadow-[0_8px_20px_-14px_rgba(91,61,242,0.55)]">
                  <Mail
                    aria-hidden="true"
                    className="size-[19px]"
                    strokeWidth={1.9}
                  />
                </span>
                <h2 className="mt-4 text-[17px] font-bold tracking-[-0.015em] text-[#0f172a]">
                  Still need a hand?
                </h2>
                <p className="mt-2 text-[13px] leading-6 text-[#667187]">
                  If your question is about a specific order, listing, or seller
                  application, send us the details and we&apos;ll point you in
                  the right direction.
                </p>
                <Link
                  href="/contact"
                  className={cn(
                    primaryLinkClassName,
                    "mt-5 h-10 w-full px-4 text-[13px]"
                  )}
                >
                  Contact support
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <a
                  href="mailto:support@pixelmart.dev"
                  className="mt-3 flex items-center justify-center gap-1.5 rounded-sm text-[12.5px] font-semibold text-[#55617a] transition-colors outline-none hover:text-[#5b3df2] focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2"
                >
                  <Mail
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={1.9}
                  />
                  support@pixelmart.dev
                </a>
              </CardContent>
            </Card>

            <Card className="rounded-[20px] border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_40px_-36px_rgba(15,23,42,0.4)] ring-0">
              <CardContent className="p-5 sm:p-6">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                  Popular destinations
                </p>
                <ul className="mt-3 space-y-1">
                  {destinations.map((destination) => {
                    const Icon = destination.icon
                    return (
                      <li key={destination.href}>
                        <Link
                          href={destination.href}
                          className="group -mx-2 flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors outline-none hover:bg-[#f7f8fd] focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30"
                        >
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f5f3ff] text-[#5b3df2]">
                            <Icon
                              aria-hidden="true"
                              className="size-4"
                              strokeWidth={1.9}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#0f172a] group-hover:text-[#5b3df2]">
                              {destination.label}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-[#9aa3b5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#5b3df2]"
                              />
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-5 text-[#7b869a]">
                              {destination.description}
                            </span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>
    </StaticPageShell>
  )
}
