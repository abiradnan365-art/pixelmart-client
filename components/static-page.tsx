import type { ReactNode } from "react"

export const primaryLinkClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#5b3df2] px-5 text-[14px] font-bold tracking-[-0.005em] text-white shadow-[0_10px_22px_-12px_rgba(91,61,242,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-[#4f32e9] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-0"

export const secondaryLinkClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dfe4ef] bg-white/80 px-5 text-[14px] font-semibold tracking-[-0.005em] text-[#1c2638] shadow-[0_6px_18px_-14px_rgba(15,23,42,0.35)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-[#cbd3e2] hover:bg-white hover:text-[#0f172a] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/25 focus-visible:ring-offset-2 active:translate-y-0"

export const eyebrowClassName =
  "inline-flex items-center gap-2 rounded-full border border-[#e2e6f3] bg-white px-3 py-1.5 text-[11.5px] leading-none font-bold tracking-[0.12em] text-[#5b3df2] uppercase shadow-[0_2px_8px_rgba(31,41,90,0.04)]"

export function StaticPageShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#fbfcff]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[linear-gradient(180deg,#f4f6fc_0%,rgba(248,249,253,0)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-36 -z-10 size-[560px] rounded-full bg-[#6553ff] opacity-[0.035] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-32 -z-10 h-[420px] w-[480px] rounded-full bg-[#9b78ff] opacity-[0.04] blur-[130px]"
      />
      {children}
    </main>
  )
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: ReactNode
  description: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="border-b border-[#edf0f7]/80">
      <div className="mx-auto w-full max-w-[1160px] px-5 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12 lg:px-6">
        <div className="max-w-3xl">
          <p className={eyebrowClassName}>
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#5b3df2]"
            />
            {eyebrow}
          </p>
          <h1 className="mt-5 text-[36px] leading-[1.08] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[44px] lg:text-[50px]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-7 text-[#55617a] sm:text-[16.5px] sm:leading-8">
            {description}
          </p>
          {children ? (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
