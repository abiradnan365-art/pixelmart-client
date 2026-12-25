import type { ReactNode } from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  PageHero,
  StaticPageShell,
  secondaryLinkClassName,
} from "@/components/static-page"
import { Card, CardContent } from "@/components/ui/card"

export type LegalSectionContent = {
  id: string
  title: string
  content: ReactNode
}

export function LegalList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-[#a99bf5]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function LegalPage({
  eyebrow,
  title,
  description,
  lastUpdated,
  summaryTitle,
  summaryPoints,
  helpTitle,
  sections,
}: {
  eyebrow: string
  title: string
  description: string
  lastUpdated: string
  summaryTitle: string
  summaryPoints: readonly string[]
  helpTitle: string
  sections: readonly LegalSectionContent[]
}) {
  return (
    <StaticPageShell>
      <PageHero eyebrow={eyebrow} title={title} description={description}>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#e2e6f3] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#55617a] shadow-[0_2px_8px_rgba(31,41,90,0.04)]">
          <ShieldCheck
            aria-hidden="true"
            className="size-3.5 text-[#5b3df2]"
            strokeWidth={2}
          />
          Last updated: {lastUpdated}
        </span>
      </PageHero>

      <section className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14 lg:px-6">
        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-8">
          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="rounded-[20px] border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.35)] ring-0">
              <CardContent className="p-5 sm:p-6">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
                  At a glance
                </p>
                <h2 className="mt-2 text-[18px] font-bold tracking-[-0.015em] text-[#0f172a]">
                  {summaryTitle}
                </h2>
                <ul className="mt-4 space-y-3">
                  {summaryPoints.map((point) => (
                    <li
                      key={point}
                      className="flex gap-2.5 text-[13px] leading-6 text-[#55617a]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[9px] size-1.5 shrink-0 rounded-full bg-[#5b3df2]"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="rounded-[20px] border border-[#e2dcfb] bg-[linear-gradient(145deg,#f7f5ff_0%,#ffffff_100%)] py-0 shadow-none ring-0">
              <CardContent className="p-5 sm:p-6">
                <h2 className="text-[15px] font-bold tracking-[-0.01em] text-[#0f172a]">
                  {helpTitle}
                </h2>
                <p className="mt-1.5 text-[13px] leading-6 text-[#667187]">
                  Email{" "}
                  <a
                    href="mailto:support@pixelmart.dev"
                    className="font-semibold text-[#5b3df2] hover:underline"
                  >
                    support@pixelmart.dev
                  </a>{" "}
                  or send us a note through the contact page.
                </p>
                <Link
                  href="/contact"
                  className={cn(
                    secondaryLinkClassName,
                    "mt-4 h-10 w-full px-4 text-[13px]"
                  )}
                >
                  Contact us
                </Link>
              </CardContent>
            </Card>
          </aside>

          <Card className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.35)] ring-0">
            <CardContent className="p-5 sm:p-8 lg:p-10">
              <div className="space-y-8 sm:space-y-10">
                {sections.map((section, index) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className={cn(
                      index > 0 && "border-t border-[#eef1f7] pt-8 sm:pt-10"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#f1eeff] px-1.5 text-[11px] font-bold text-[#5b3df2]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-[19px] leading-7 font-bold tracking-[-0.02em] text-[#0f172a] sm:text-[21px]">
                        {section.title}
                      </h2>
                    </div>
                    <div className="mt-3 space-y-3 text-[14px] leading-7 text-[#55617a] sm:pl-9">
                      {section.content}
                    </div>
                  </section>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </StaticPageShell>
  )
}
