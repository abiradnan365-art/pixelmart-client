"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-[#e5e9f2] bg-white text-[#101828] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.3)]",
          description: "text-[#667187]",
          actionButton: "bg-[#5b3df2] text-white",
          cancelButton: "bg-[#f4f6fb] text-[#344054]",
        },
      }}
      {...props}
    />
  )
}
