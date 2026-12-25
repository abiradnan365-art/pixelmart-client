import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  HelpCircle,
  Mail,
  MapPin,
  Store,
  type LucideIcon,
} from "lucide-react"

import { ContactForm } from "@/components/contact-form"
import {
  PageHero,
  StaticPageShell,
  primaryLinkClassName,
  secondaryLinkClassName,
} from "@/components/static-page"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Contact — PixelMart",
  description:
    "Contact the PixelMart team about buying, selling, payments, seller applications, or your account.",
}

type ContactChannel = {
  icon: LucideIcon
  title: string
  lines: readonly string[]
  description: string
  href?: string
  linkLabel?: string
}

const contactChannels: readonly ContactChannel[] = [
  {
    icon: Mail,
    title: "Email support",
    lines: ["support@pixelmart.dev"],
    description:
      "Best for questions about your account, an order, a payment, or a seller application.",
    href: "mailto:support@pixelmart.dev",
    linkLabel: "Send an email",
  },
  {
    icon: MapPin,
    title: "Location",
    lines: ["Dhaka, Bangladesh"],
    description:
      "PixelMart is an online marketplace supporting buyers and independent creators worldwide.",
  },
  {
    icon: HelpCircle,
    title: "Self-service help",
    lines: ["Frequently asked questions"],
    description:
      "Find quick answers about buying, downloads, selling, commission, approvals, refunds, AI Finder, and account roles.",
    href: "/faq",
    linkLabel: "Visit the FAQ",
  },
  {
    icon: Store,
    title: "Seller applications",
    lines: ["Open your PixelMart storefront"],
    description:
      "Read how the application and admin approval process work before applying to sell your digital products.",
    href: "/become-seller",
    linkLabel: "Become a Seller",
  },
]

export default function ContactPage() {
  return (
    <StaticPageShell>
      <PageHero
        eyebrow="Contact"
        title="Let's get you the right answer."
        description="Questions about a purchase, selling on PixelMart, or a product listing? Reach the team using the details below or send a message through the form."
      >
        <a href="mailto:support@pixelmart.dev" className={primaryLinkClassName}>
          <Mail aria-hidden="true" className="size-4" />
          Email support
        </a>
        <Link href="/faq" className={secondaryLinkClassName}>
          Browse the FAQ
        </Link>
      </PageHero>

      <section className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14 lg:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start lg:gap-8">
          <div className="space-y-4">
            <div className="mb-2">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                Contact details
              </p>
              <h2 className="mt-2 text-[24px] leading-tight font-extrabold tracking-[-0.025em] text-[#0f172a]">
                Ways to reach us
              </h2>
              <p className="mt-2 text-[14px] leading-6 text-[#667187]">
                Choose the channel that fits your question. For order-specific
                issues, include your registered email and order details.
              </p>
            </div>

            {contactChannels.map((channel) => {
              const Icon = channel.icon
              const actionClassName =
                "mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#5b3df2] outline-none hover:text-[#4f32e9] hover:underline focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 rounded-sm"

              return (
                <Card
                  key={channel.title}
                  className="rounded-[20px] border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-34px_rgba(15,23,42,0.4)] ring-0"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
                        <Icon
                          aria-hidden="true"
                          className="size-[19px]"
                          strokeWidth={1.9}
                        />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#0f172a]">
                          {channel.title}
                        </h3>
                        {channel.lines.map((line) => (
                          <p
                            key={line}
                            className="mt-1 text-[13.5px] font-semibold break-words text-[#3f4b61]"
                          >
                            {line}
                          </p>
                        ))}
                        <p className="mt-2 text-[12.5px] leading-6 text-[#7b869a]">
                          {channel.description}
                        </p>
                        {channel.href && channel.linkLabel ? (
                          channel.href.startsWith("mailto:") ? (
                            <a href={channel.href} className={actionClassName}>
                              {channel.linkLabel}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </a>
                          ) : (
                            <Link
                              href={channel.href}
                              className={actionClassName}
                            >
                              {channel.linkLabel}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </Link>
                          )
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <ContactForm />
        </div>
      </section>
    </StaticPageShell>
  )
}
