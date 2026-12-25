import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Code2,
  CreditCard,
  Download,
  FolderKanban,
  Layers,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Users,
  Wallet,
} from "lucide-react"

import {
  PageHero,
  StaticPageShell,
  primaryLinkClassName,
  secondaryLinkClassName,
} from "@/components/static-page"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "About — PixelMart",
  description:
    "Learn how PixelMart helps independent creators sell digital products and how buyers discover, purchase, and review them.",
}

const facts = [
  {
    value: "10%",
    label: "Platform commission",
    detail: "Flat share retained on each paid sale",
  },
  {
    value: "90%",
    label: "Seller net earnings",
    detail: "What creators keep after commission",
  },
  {
    value: "5",
    label: "Product categories",
    detail: "From UI kits to source code",
  },
  {
    value: "3",
    label: "Account roles",
    detail: "Buyer, Seller, and Admin workspaces",
  },
] as const

const principles = [
  {
    icon: Store,
    title: "Independent sellers, one catalog",
    description:
      "Creators list and manage their own digital products from a dedicated Seller Dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Admin review before publishing",
    description:
      "Only products approved by an admin appear publicly, so buyers can browse with confidence.",
  },
  {
    icon: CreditCard,
    title: "Server-verified checkout",
    description:
      "Payments are initiated and confirmed on the backend before an order or download access is created.",
  },
  {
    icon: Star,
    title: "Verified buyer reviews",
    description:
      "Only buyers with a paid order for a product can leave a review, keeping ratings grounded in real purchases.",
  },
] as const

const buyingSteps = [
  {
    icon: Search,
    title: "Search and explore",
    description:
      "Start on the homepage or open Explore Products. Search by keyword, filter by category, price, or rating, and sort the results to find the right fit.",
  },
  {
    icon: BookOpen,
    title: "Check the product details",
    description:
      "Review the description, category, price, seller information, related products, and verified buyer reviews before deciding.",
  },
  {
    icon: Users,
    title: "Create a Buyer account or log in",
    description:
      "Guests can browse freely, but purchasing requires an account. Every new account starts with the Buyer role and gets its own dashboard.",
  },
  {
    icon: Download,
    title: "Pay securely and download",
    description:
      "Once the backend confirms payment, the order appears in Buyer Dashboard → Orders with download access, and you can leave a review.",
  },
] as const

const sellingSteps = [
  {
    icon: Store,
    title: "Apply to become a seller",
    description:
      "Register as a Buyer, then open Become a Seller and share your shop name, description, and optional portfolio URL for admin review.",
  },
  {
    icon: Layers,
    title: "Add your digital products",
    description:
      "From the Seller Dashboard, add a title, description, category, price, thumbnail, and download URL for each product you want to sell.",
  },
  {
    icon: BadgeCheck,
    title: "Get admin approval",
    description:
      "New products start as pending until an admin approves them. Only approved listings appear publicly, and edits to approved products require re-approval.",
  },
  {
    icon: Wallet,
    title: "Track sales and earnings",
    description:
      "Paid orders increase product total sales and accrue your 90% net earnings after PixelMart's 10% commission. Follow sales, reviews, and top products in your dashboard.",
  },
] as const

const categories = [
  {
    name: "UI Kits",
    icon: Layers,
    description:
      "Figma components, design systems, dashboards, and reusable interface elements ready to customize.",
    accent: "bg-[#f1eeff] text-[#5b3df2]",
  },
  {
    name: "Templates",
    icon: FolderKanban,
    description:
      "Website and landing page templates for portfolios, storefronts, SaaS products, and more.",
    accent: "bg-[#eef6ff] text-[#2563eb]",
  },
  {
    name: "Graphics",
    icon: Palette,
    description:
      "Illustrations, icons, 3D assets, and visual packs for brands, presentations, and digital products.",
    accent: "bg-[#fff4ec] text-[#ea580c]",
  },
  {
    name: "E-books",
    icon: BookOpen,
    description:
      "Practical guides, handbooks, and learning resources for designers, developers, and founders.",
    accent: "bg-[#eefbf3] text-[#059669]",
  },
  {
    name: "Source Code",
    icon: Code2,
    description:
      "Starter kits, components, and production-ready scripts for web and application projects.",
    accent: "bg-[#fdf2ff] text-[#a21caf]",
  },
] as const

function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-2.5 text-[27px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#0f172a] sm:text-[33px]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-[15px] leading-7 text-[#55617a]">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export default function AboutPage() {
  return (
    <StaticPageShell>
      <PageHero
        eyebrow="About PixelMart"
        title="A digital marketplace built for creators and the people who buy from them."
        description="PixelMart brings UI kits, templates, graphics, e-books, and source code together in one curated storefront. Independent sellers list their work, buyers purchase with confidence, and admins keep the marketplace trustworthy."
      >
        <Link href="/explore" className={primaryLinkClassName}>
          Explore Products
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <Link href="/become-seller" className={secondaryLinkClassName}>
          Become a Seller
        </Link>
      </PageHero>

      {/* Facts strip */}
      <section
        aria-label="PixelMart at a glance"
        className="mx-auto w-full max-w-[1160px] px-5 pt-8 sm:px-8 sm:pt-10 lg:px-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {facts.map((fact) => (
            <Card
              key={fact.label}
              className="rounded-[20px] border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.4)] ring-0"
            >
              <CardContent className="p-5 sm:p-6">
                <p className="text-[30px] leading-none font-extrabold tracking-[-0.04em] text-[#0f172a] sm:text-[36px]">
                  {fact.value}
                </p>
                <p className="mt-2.5 text-[13px] font-bold text-[#1c2638] sm:text-[14px]">
                  {fact.label}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[#7b869a]">
                  {fact.detail}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* What is PixelMart */}
      <section className="mx-auto w-full max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-14">
          <div>
            <SectionIntro
              eyebrow="What is PixelMart?"
              title="One marketplace for digital products built by independent creators."
            />
            <div className="mt-5 space-y-4 text-[15px] leading-7 text-[#55617a]">
              <p>
                PixelMart is a multi-vendor marketplace for downloadable digital
                products. Instead of hunting across scattered storefronts,
                buyers can discover UI kits, templates, graphics, e-books, and
                source code in one searchable catalog built on real product,
                order, and review data.
              </p>
              <p>
                Every listing is created by a seller and reviewed by an admin
                before it appears publicly. Sellers get a dashboard for
                products, sales, earnings, and reviews, while buyers get order
                history, downloads, a wishlist, and verified reviews in one
                place.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#f1eeff] px-4 text-[13px] font-bold text-[#5b3df2] transition-colors hover:bg-[#e8e2ff]"
              >
                Browse the catalog
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/faq"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#f5f6fb] hover:text-[#0f172a]"
              >
                Read the FAQ
              </Link>
            </div>
          </div>

          <Card className="rounded-[24px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-38px_rgba(15,23,42,0.4)] ring-0">
            <CardContent className="p-5 sm:p-7">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                How the marketplace works
              </p>
              <ul className="mt-5 space-y-4">
                {principles.map((principle) => {
                  const Icon = principle.icon
                  return (
                    <li key={principle.title} className="flex gap-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f5f3ff] text-[#5b3df2]">
                        <Icon
                          aria-hidden="true"
                          className="size-[18px]"
                          strokeWidth={1.9}
                        />
                      </span>
                      <div>
                        <p className="text-[14px] font-bold tracking-[-0.01em] text-[#0f172a]">
                          {principle.title}
                        </p>
                        <p className="mt-1 text-[13px] leading-6 text-[#667187]">
                          {principle.description}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How buying works */}
      <section className="border-y border-[#edf0f7] bg-[linear-gradient(180deg,#f8f9fe_0%,#fbfcff_100%)]">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SectionIntro
              eyebrow="For buyers"
              title="How buying works"
              description="From browsing to downloading, every step is designed to keep product details, payments, and access clear."
            />
            <Link
              href="/explore"
              className="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-xl border border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#1c2638] transition-colors hover:border-[#cbd3e2] hover:bg-[#f9faff]"
            >
              Start exploring
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {buyingSteps.map((step, index) => {
              const Icon = step.icon
              return (
                <Card
                  key={step.title}
                  className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-32px_rgba(15,23,42,0.35)] ring-0"
                >
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
                        <Icon
                          aria-hidden="true"
                          className="size-5"
                          strokeWidth={1.9}
                        />
                      </span>
                      <span className="text-[12px] font-bold tracking-[0.12em] text-[#a0a8b8]">
                        STEP {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[17px] font-bold tracking-[-0.015em] text-[#0f172a]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* How selling works */}
      <section className="mx-auto w-full max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
        <SectionIntro
          eyebrow="For sellers"
          title="How selling works"
          description="Open a storefront, publish approved products, and track the 90% you keep from every paid sale."
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch">
          <Card className="relative overflow-hidden rounded-[24px] border-0 bg-[#0d1526] py-0 text-white shadow-[0_28px_60px_-32px_rgba(13,21,38,0.7)] ring-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-[#5b3df2] opacity-30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -left-16 size-64 rounded-full bg-[#8b5cf6] opacity-20 blur-3xl"
            />
            <div className="relative flex h-full flex-col p-6 sm:p-8">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#c7bbff] uppercase">
                <Sparkles
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={2}
                />
                Creator payouts
              </span>
              <p className="mt-7 text-[66px] leading-none font-extrabold tracking-[-0.055em] text-white sm:text-[78px]">
                90<span className="text-[#a99bf5]">%</span>
              </p>
              <p className="mt-2 text-[16px] font-semibold text-white">
                seller payout on every paid sale
              </p>
              <p className="mt-3 max-w-md text-[14px] leading-7 text-slate-300">
                PixelMart keeps a flat 10% platform commission. The remaining
                90% is recorded as your net earnings, and your Seller Dashboard
                breaks down gross sales, commission, and take-home amounts from
                paid orders.
              </p>
              <div className="mt-auto flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 pt-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#c7bbff]">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-[18px]"
                    strokeWidth={1.9}
                  />
                </span>
                <p className="text-[12.5px] leading-5 text-slate-300">
                  Earnings and sales statistics are calculated from completed
                  paid orders, so your dashboard reflects real marketplace
                  activity.
                </p>
              </div>
            </div>
          </Card>

          <Card className="rounded-[24px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-38px_rgba(15,23,42,0.4)] ring-0">
            <CardContent className="p-5 sm:p-7">
              <ol className="space-y-5">
                {sellingSteps.map((step, index) => {
                  const Icon = step.icon
                  return (
                    <li key={step.title} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[13px] font-extrabold text-[#5b3df2]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {index < sellingSteps.length - 1 ? (
                          <span
                            aria-hidden="true"
                            className="mt-2 w-px flex-1 bg-[#e9ecf5]"
                          />
                        ) : null}
                      </div>
                      <div className="pb-1">
                        <div className="flex items-center gap-2">
                          <Icon
                            aria-hidden="true"
                            className="size-4 text-[#5b3df2]"
                            strokeWidth={1.9}
                          />
                          <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#0f172a]">
                            {step.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 text-[13.5px] leading-6 text-[#667187]">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
              <div className="mt-6 border-t border-[#eef1f7] pt-5">
                <Link href="/become-seller" className={primaryLinkClassName}>
                  Apply to sell
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-[#edf0f7] bg-[linear-gradient(180deg,#f8f9fe_0%,#fbfcff_100%)]">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
          <SectionIntro
            eyebrow="Explore by category"
            title="Five categories, one growing library."
            description="Every product on PixelMart belongs to one of these categories, making it easy to browse by the type of asset you need."
          />

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <Link
                  key={category.name}
                  href={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group block h-full rounded-[20px] outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2"
                >
                  <Card className="h-full rounded-[20px] border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.38)] ring-0 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-[#d8d7f5] group-hover:shadow-[0_20px_40px_-28px_rgba(91,61,242,0.35)]">
                    <CardContent className="flex h-full flex-col p-5">
                      <span
                        className={`grid size-11 place-items-center rounded-2xl ${category.accent}`}
                      >
                        <Icon
                          aria-hidden="true"
                          className="size-5"
                          strokeWidth={1.9}
                        />
                      </span>
                      <h3 className="mt-4 text-[16px] font-bold tracking-[-0.015em] text-[#0f172a]">
                        {category.name}
                      </h3>
                      <p className="mt-2 flex-1 text-[12.5px] leading-6 text-[#667187]">
                        {category.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#5b3df2]">
                        Browse
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20 lg:px-6">
        <Card className="overflow-hidden rounded-[26px] border border-[#e2dcfb] bg-[linear-gradient(135deg,#f4f1ff_0%,#ffffff_52%,#f8f6ff_100%)] py-0 shadow-none ring-0">
          <div className="flex flex-col gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                Find your next digital asset
              </p>
              <h2 className="mt-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#0f172a] sm:text-[32px]">
                Ready to explore PixelMart?
              </h2>
              <p className="mt-3 text-[14.5px] leading-7 text-[#55617a]">
                Browse admin-approved products from independent creators, or
                apply to open your own storefront and keep 90% of every paid
                sale.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/explore" className={primaryLinkClassName}>
                Explore Products
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href="/become-seller" className={secondaryLinkClassName}>
                Become a Seller
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </StaticPageShell>
  )
}
