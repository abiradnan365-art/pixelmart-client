"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X, Zap } from "lucide-react"

import { cn } from "@/lib/utils"

type NavLink = {
  label: string
  href: string
  active?: boolean
}

const primaryLinks: readonly NavLink[] = [
  { label: "Home", href: "#top", active: true },
  { label: "Explore Products", href: "#explore" },
  { label: "Become a Seller", href: "#sell" },
]

function BrandMark() {
  return (
    <a
      href="#top"
      aria-label="PixelMart home"
      className="group flex shrink-0 items-center gap-[10px] rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-4"
    >
      <span className="grid size-9 place-items-center rounded-[10px] bg-[linear-gradient(145deg,#765bfb_0%,#6043f5_48%,#5334e8_100%)] text-white shadow-[0_7px_16px_-6px_rgba(91,61,242,0.65),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-[19px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 4.25 7.35v9.3L12 21l7.75-4.35v-9.3L12 3Z" />
          <path d="m4.5 7.5 7.5 4.2 7.5-4.2" />
          <path d="M12 11.7V21" />
        </svg>
      </span>
      <span className="text-[21px] leading-none font-extrabold tracking-[-0.04em] text-[#0d1526]">
        Pixel<span className="text-[#5b3df2]">Mart</span>
      </span>
    </a>
  )
}

function AiFinderBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center gap-[5px] rounded-[11px] bg-[#f4f0ff] px-3 text-[13px] font-semibold tracking-[-0.005em] text-[#5b3df2] transition-colors duration-200 hover:bg-[#ece5ff]",
        className,
      )}
    >
      <Zap
        aria-hidden="true"
        className="size-[15px] fill-[#6b4df6] stroke-[#6b4df6]"
        strokeWidth="1.8"
      />
      AI Finder
    </span>
  )
}

export function Navbar() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-[#edf0f7] bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-full w-full max-w-[1264px] items-center justify-between px-5 sm:px-8 lg:px-6">
        <BrandMark />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary"
          className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 lg:-ml-[28px] lg:flex"
        >
          {primaryLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-[11px] px-3.5 text-[13.5px] tracking-[-0.005em] whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30",
                link.active
                  ? "bg-[#eef1ff] font-semibold text-[#5b3df2]"
                  : "font-medium text-[#1c2638] hover:bg-[#f5f6fb] hover:text-[#0f172a]",
              )}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#ai-finder"
            className="rounded-[11px] outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30"
          >
            <AiFinderBadge />
          </a>
        </nav>

        {/* Desktop account actions */}
        <div className="hidden items-center gap-8 lg:flex">
          <Link
            href="/login"
            className="rounded-md text-[13.5px] font-semibold tracking-[-0.005em] text-[#1c2638] transition-colors duration-200 outline-none hover:text-[#5b3df2] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-4"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center justify-center rounded-[11px] bg-[#5b3df2] px-[18px] text-[13.5px] font-bold tracking-[-0.005em] text-white shadow-[0_7px_16px_-7px_rgba(91,61,242,0.8),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 outline-none hover:-translate-y-px hover:bg-[#4f32e9] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-0"
          >
            Register
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((current) => !current)}
          className="grid size-10 place-items-center rounded-[11px] border border-[#e7eaf3] bg-white text-[#172033] transition-colors outline-none hover:bg-[#f6f7fb] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 lg:hidden"
        >
          {open ? (
            <X aria-hidden="true" className="size-5" strokeWidth={2} />
          ) : (
            <Menu aria-hidden="true" className="size-5" strokeWidth={2} />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      <div
        id="mobile-navigation"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute top-full right-0 left-0 overflow-hidden border-b border-[#edf0f7] bg-white transition-[max-height,opacity,box-shadow] duration-300 ease-out lg:hidden",
          open
            ? "max-h-[480px] opacity-100 shadow-[0_26px_44px_-26px_rgba(15,23,42,0.28)]"
            : "pointer-events-none max-h-0 opacity-0",
        )}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex w-full max-w-[1264px] flex-col gap-1 px-5 pt-4 pb-6 sm:px-8"
        >
          {primaryLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center rounded-xl px-3.5 text-[15px] transition-colors",
                link.active
                  ? "bg-[#eef1ff] font-semibold text-[#5b3df2]"
                  : "font-medium text-[#1c2638] hover:bg-[#f5f6fb]",
              )}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#ai-finder"
            onClick={() => setOpen(false)}
            className="mt-1 flex rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30"
          >
            <AiFinderBadge className="h-11 w-full justify-start text-[15px]" />
          </a>

          <div className="my-3 h-px bg-[#edf0f7]" />

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#dfe4ef] text-[14px] font-semibold text-[#1c2638] transition-colors hover:bg-[#f6f7fb]"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#5b3df2] text-[14px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(91,61,242,0.8)] transition-colors hover:bg-[#4f32e9]"
            >
              Register
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
