"use client"

import { useRouter } from "next/navigation"
import { useId, useRef, useState, type FormEvent } from "react"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"

export function HeroSearch() {
  const router = useRouter()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = query.trim()

    if (!value) {
      setStatus("Type a template, UI kit, or keyword to start searching.")
      inputRef.current?.focus()
      return
    }

    setStatus(`Searching PixelMart for “${value}”…`)
    router.push(`/explore?search=${encodeURIComponent(value)}`)
  }

  return (
    <div className="mt-[27px] w-full max-w-[575px]">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative flex h-[62px] items-center rounded-[16px] border border-[#e1e5f2] bg-white p-[7px] pl-0 shadow-[0_12px_28px_-18px_rgba(29,41,90,0.28),0_2px_5px_rgba(29,41,90,0.03)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#b9aef8] focus-within:shadow-[0_16px_34px_-18px_rgba(91,61,242,0.38),0_2px_5px_rgba(29,41,90,0.04)]"
      >
        <label htmlFor={inputId} className="sr-only">
          Search digital assets
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-[21px] size-[19px] -translate-y-1/2 text-[#6d7990]"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          id={inputId}
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search templates, Figma UI kits, Next.js..."
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent pr-3 pl-[46px] text-[14px] font-normal tracking-[-0.002em] text-[#101828] outline-none placeholder:text-[#8d97aa] [&::-webkit-search-cancel-button]:appearance-none"
        />
        <button
          type="submit"
          className="inline-flex h-[46px] shrink-0 items-center justify-center rounded-[11px] bg-[#5b3df2] px-[25px] text-[14px] font-bold tracking-[-0.005em] text-white shadow-[0_9px_18px_-9px_rgba(91,61,242,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 outline-none hover:bg-[#4e32e7] hover:shadow-[0_11px_22px_-9px_rgba(91,61,242,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-px"
        >
          Search Assets
        </button>
      </form>

      <p
        role="status"
        aria-live="polite"
        className={cn(
          "overflow-hidden pl-2 text-[12.5px] leading-5 font-medium text-[#63708a] transition-all duration-200",
          status ? "mt-2.5 max-h-6 opacity-100" : "mt-0 max-h-0 opacity-0",
        )}
      >
        {status || "\u00A0"}
      </p>
    </div>
  )
}
