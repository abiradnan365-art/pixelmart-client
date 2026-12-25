import Image from "next/image"
import Link from "next/link"

import { HeroSearch } from "@/components/hero-search"

type Category = {
  label: string
  src: string
  alt: string
  aspect: string
  column: "left" | "right"
  preload?: boolean
}

const categories: readonly Category[] = [
  {
    label: "Figma UI Kits",
    src: "/images/hero-figma-kits.jpg",
    alt: "Dark analytics dashboard template from a Figma UI kit",
    aspect: "aspect-[224/134]",
    column: "left",
    preload: true,
  },
  {
    label: "Source Code",
    src: "/images/hero-source-code.jpg",
    alt: "Laptop displaying a live analytics dashboard built from production source code",
    aspect: "aspect-[224/110]",
    column: "right",
  },
  {
    label: "3D & Graphics",
    src: "/images/hero-3d-graphics.svg",
    alt: "Abstract 3D waves in orange, cyan and violet",
    aspect: "aspect-[224/109]",
    column: "left",
  },
  {
    label: "E-Books & Guides",
    src: "/images/hero-ebooks.jpg",
    alt: "Open book with reading glasses beside a cup of latte on a white bed",
    aspect: "aspect-[224/134]",
    column: "right",
  },
]

function CategoryCard({ label, src, alt, aspect, preload }: Category) {
  return (
    <article className="group rounded-[16px] border border-[#e8ecf6] bg-white p-[9px] shadow-[0_18px_32px_-20px_rgba(25,35,80,0.3),0_6px_14px_-8px_rgba(25,35,80,0.1)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_40px_-20px_rgba(25,35,80,0.36),0_10px_18px_-10px_rgba(25,35,80,0.14)]">
      <div
        className={`relative w-full overflow-hidden rounded-[10px] bg-[#eef1f8] ${aspect}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1280px) 224px, (min-width: 640px) 240px, 45vw"
          preload={preload}
          loading={preload ? undefined : "eager"}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
        />
      </div>
      <p className="px-[2px] pt-[10px] pb-px text-[13px] leading-[18px] font-bold tracking-[-0.005em] text-[#0f172a]">
        {label}
      </p>
    </article>
  )
}

export function Banner() {
  const leftCards = categories.filter((card) => card.column === "left")
  const rightCards = categories.filter((card) => card.column === "right")

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-64px)] flex-col overflow-hidden"
    >
      {/* Soft lavender canvas */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#f5f6fc_0%,#f8f9fd_48%,#fbfcff_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-44 -left-36 -z-10 size-[620px] rounded-full bg-[#6553ff] opacity-[0.028] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 -right-28 -z-10 h-[520px] w-[600px] rounded-full bg-[#9b78ff] opacity-[0.03] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-56 left-1/3 -z-10 h-[460px] w-[680px] rounded-full bg-[#7a68ff] opacity-[0.02] blur-[150px]"
      />

      <div className="relative mx-auto flex w-full max-w-[1332px] flex-1 flex-col px-5 pt-12 pb-16 sm:px-8 xl:grid xl:grid-cols-[minmax(0,1fr)_500px] xl:items-start xl:gap-x-14 xl:px-6 xl:pt-[56px]">
        {/* Copy + search */}
        <div className="animate-in fade-in slide-in-from-bottom-3 w-full max-w-[740px] duration-500 motion-reduce:animate-none xl:max-w-none">
          <p className="inline-flex h-[30px] items-center gap-2 rounded-full border border-[#e2e6f3] bg-white px-3 text-[12px] leading-none font-semibold tracking-[-0.002em] text-[#3f4a63] shadow-[0_2px_8px_rgba(31,41,90,0.04)]">
            <span
              aria-hidden="true"
              className="size-[7px] shrink-0 rounded-full bg-[#5b3df2] shadow-[0_0_0_3px_rgba(91,61,242,0.1)]"
            />
            Over 1,200+ Curated Digital Assets
          </p>

          <h1
            id="hero-heading"
            className="mt-[22px] text-[44px] leading-[0.96] font-extrabold tracking-[-0.025em] text-[#0f172a] min-[1320px]:text-[60px]! sm:text-[52px] md:text-[56px] lg:text-[60px] lg:leading-[0.98] xl:text-[56px]"
          >
            Discover Premium <span className="text-[#5b3df2]">Digital</span>
            <br className="hidden md:block" />{" "}
            <span className="text-[#5b3df2]">Products</span> Built by
            <br className="hidden md:block" /> Creators
          </h1>

          <p className="mt-[28px] max-w-[720px] text-[18px] leading-[28px] tracking-[-0.002em] text-[#55617a]">
            Website templates, UI kits, production source code, 3D graphics, and
            e-books. <br className="hidden lg:block" />
            Secure checkout, instant downloads, and creator-friendly tools.
          </p>

          <HeroSearch />

          <div className="mt-[30px] flex flex-wrap items-center gap-[10px]">
            <Link
              href="/explore"
              className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#101828] px-[18px] text-[14px] font-bold tracking-[-0.005em] text-white shadow-[0_8px_16px_-9px_rgba(16,24,40,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-[#1c293f] focus-visible:ring-3 focus-visible:ring-[#101828]/25 focus-visible:ring-offset-2 active:translate-y-0"
            >
              Explore Marketplace
            </Link>
            <Link
              href="/become-seller"
              className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#d4dae6] bg-white/55 px-6 text-[14px] font-semibold tracking-[-0.005em] text-[#1d2939] backdrop-blur-sm transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-[#c3cbd9] hover:bg-white hover:text-[#0f172a] hover:shadow-[0_8px_18px_-12px_rgba(29,41,57,0.28)] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/25 focus-visible:ring-offset-2 active:translate-y-0"
            >
              Start Selling (90% Payout)
            </Link>
          </div>
        </div>

        {/* Staggered category showcase */}
        <div
          id="explore"
          aria-label="Featured digital asset categories"
          className="animate-in fade-in slide-in-from-bottom-3 mx-auto mt-14 w-full max-w-[500px] scroll-mt-28 duration-700 motion-reduce:animate-none xl:mt-[47px] xl:max-w-none"
        >
          <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4">
            <div className="flex flex-col gap-[15px]">
              {leftCards.map((card) => (
                <CategoryCard key={card.label} {...card} />
              ))}
            </div>
            <div className="flex flex-col gap-[14px] pt-[21px]">
              {rightCards.map((card) => (
                <CategoryCard key={card.label} {...card} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
