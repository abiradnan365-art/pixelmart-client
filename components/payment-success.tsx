"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  ImageIcon,
  Loader2,
  ShoppingBag,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { Card, CardContent } from "@/components/ui/card"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type VerifiedOrder = {
  _id?: string
  productId?: string
  productTitle?: string
  productImage?: string
  amount?: number
  status?: string
  downloadFileUrl?: string
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")?.trim() || ""

  const [order, setOrder] = useState<VerifiedOrder | null>(null)
  const [isVerifying, setIsVerifying] = useState(Boolean(sessionId))
  const [error, setError] = useState(
    sessionId ? "" : "No payment session ID was provided.",
  )

  useEffect(() => {
    if (!error) return
    toast.error(error, { id: "payment-error" })
  }, [error])

  useEffect(() => {
    if (!sessionId) return

    const controller = new AbortController()
    let active = true

    async function verifySession() {
      setIsVerifying(true)
      setError("")

      try {
        const response = await apiFetch(`${API_BASE_URL}/api/checkout/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
          signal: controller.signal,
        })

        const payload = (await response.json().catch(() => null)) as
          | (VerifiedOrder & { message?: string })
          | null

        if (!response.ok || !payload) {
          throw new Error(
            payload?.message || "Payment verification failed.",
          )
        }

        if (!active) return
        setOrder(payload)
        const productLabel = payload.productTitle?.trim()
        toast.success(
          productLabel
            ? `Payment successful. "${productLabel}" is ready to download.`
            : "Payment successful. Your download is ready.",
          { id: "payment-success" },
        )
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setOrder(null)
        setError(
          err instanceof Error
            ? err.message
            : "We could not verify your payment.",
        )
      } finally {
        if (active) setIsVerifying(false)
      }
    }

    verifySession()

    return () => {
      active = false
      controller.abort()
    }
  }, [sessionId])

  if (isVerifying) {
    return (
      <Card className="mx-auto max-w-xl rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-34px_rgba(15,23,42,0.38)] ring-0">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <Loader2
            aria-hidden="true"
            className="size-10 animate-spin text-[#5b3df2]"
          />
          <h1 className="mt-5 text-[22px] font-bold tracking-[-0.02em] text-[#101828]">
            Verifying your payment…
          </h1>
          <p className="mt-2 max-w-sm text-[14px] text-[#667187]">
            Confirming your Stripe transaction and unlocking your digital
            download.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (error || !order) {
    return (
      <Card className="mx-auto max-w-xl rounded-[22px] border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-red-100 text-red-600">
            <AlertCircle aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-5 text-[22px] font-bold tracking-[-0.02em] text-[#101828]">
            Payment could not be verified
          </h1>
          <p role="alert" className="mt-2 max-w-md text-[14px] text-red-700">
            {error || "Unable to confirm your order."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/buyer/orders"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0d1526] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#18233a]"
            >
              My Orders
            </Link>
            <Link
              href="/explore"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#f7f8fc]"
            >
              Explore Products
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  const formattedAmount = Number.isFinite(Number(order.amount))
    ? priceFormatter.format(Number(order.amount))
    : "$0.00"

  return (
    <Card className="mx-auto max-w-xl rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-34px_rgba(15,23,42,0.38)] ring-0">
      <CardContent className="px-6 py-10 text-center sm:px-9">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 aria-hidden="true" className="size-7" />
        </span>

        <h1 className="mt-5 text-[24px] font-extrabold tracking-[-0.025em] text-[#101828] sm:text-[28px]">
          Payment Successful!
        </h1>
        <p className="mt-2 text-[14px] text-[#667187]">
          Thank you for your purchase. Your digital asset is ready to download.
        </p>

        <div className="mt-7 flex items-center gap-4 rounded-2xl border border-[#e8ebf5] bg-[#fbfcff] p-4 text-left">
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8ebf5] bg-[#f4f1ff]">
            <ImageIcon aria-hidden="true" className="size-5 text-[#a5adc0]" />
            {order.productImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
              <img
                src={order.productImage}
                alt={order.productTitle || "Purchased product"}
                className="absolute inset-0 size-full object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold text-[#101828]">
              {order.productTitle || "Digital Product"}
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-[#5b3df2] tabular-nums">
              Paid {formattedAmount} USD
            </p>
          </div>
        </div>

        <div className="mt-7 space-y-3">
          {order.downloadFileUrl ? (
            <a
              href={order.downloadFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-[14.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(5,150,105,0.85)] transition-colors hover:bg-emerald-700"
            >
              <Download aria-hidden="true" className="size-4" />
              Download Product
            </a>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/dashboard/buyer/orders"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13.5px] font-bold text-white transition-colors hover:bg-[#4f32e9]"
            >
              <ShoppingBag aria-hidden="true" className="size-4" />
              View Buyer Orders
            </Link>
            <Link
              href="/explore"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dfe4ef] bg-white px-4 text-[13.5px] font-semibold text-[#344054] transition-colors hover:bg-[#f7f8fc]"
            >
              Explore More
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function PaymentSuccessView() {
  return (
    <Suspense
      fallback={
        <Card className="mx-auto max-w-xl rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[300px] items-center justify-center p-10">
            <Loader2
              aria-hidden="true"
              className="size-8 animate-spin text-[#5b3df2]"
            />
          </CardContent>
        </Card>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  )
}
