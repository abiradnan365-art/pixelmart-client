"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Store,
  Upload,
  Wallet,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type SellerApplication = {
  _id?: string
  applicantName?: string
  applicantEmail?: string
  shopName?: string
  description?: string
  portfolioUrl?: string
  status?: string
  createdAt?: string
}

type FormErrors = {
  shopName?: string
  description?: string
  portfolioUrl?: string
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}

function resolveRole(role?: string | null) {
  const normalized = role?.trim().toLowerCase()
  if (normalized === "seller" || normalized === "admin") return normalized
  return "buyer"
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function ApplicationSkeleton() {
  return (
    <Card
      role="status"
      aria-label="Loading seller application"
      className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
    >
      <span className="sr-only">Loading seller application…</span>
      <CardContent className="space-y-4 p-6">
        <Skeleton className="h-3 w-28 bg-[#edf0f7]" />
        <Skeleton className="h-7 w-56 bg-[#edf0f7]" />
        <Skeleton className="h-3.5 w-full bg-[#edf0f7]" />
        <Skeleton className="h-3.5 w-4/5 bg-[#edf0f7]" />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-3 w-20 bg-[#edf0f7]" />
          <Skeleton className="h-10 w-full rounded-xl bg-[#edf0f7]" />
          <Skeleton className="h-3 w-20 bg-[#edf0f7]" />
          <Skeleton className="h-24 w-full rounded-xl bg-[#edf0f7]" />
          <Skeleton className="h-10 w-full rounded-xl bg-[#e8e5ff]" />
        </div>
      </CardContent>
    </Card>
  )
}

const benefits = [
  {
    icon: Store,
    title: "Open your storefront",
    description:
      "List UI kits, templates, graphics, source code, or e-books for buyers across PixelMart.",
  },
  {
    icon: Wallet,
    title: "Keep 90% of every sale",
    description:
      "PixelMart retains a 10% platform commission and the rest is credited as your net earning.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed and trusted",
    description:
      "Admin-approved applications and products keep the marketplace safe for every buyer.",
  },
] as const

function StatusBadge({ status }: { status: string }) {
  const isApproved = status === "approved"
  const isRejected = status === "rejected"

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[11px] font-bold capitalize",
        isApproved
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : isRejected
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-amber-200 bg-amber-50 text-amber-700",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          isApproved
            ? "bg-emerald-500"
            : isRejected
              ? "bg-red-500"
              : "bg-amber-500",
        )}
      />
      {status}
    </Badge>
  )
}

export function BecomeSeller() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined
  const role = resolveRole(user?.role)
  const buyerEmail = user?.email?.trim().toLowerCase() || ""
  const isGuest = !isSessionPending && !user

  const [application, setApplication] = useState<SellerApplication | null>(
    null,
  )
  const [isLoadingApplication, setIsLoadingApplication] = useState(true)
  const [applicationError, setApplicationError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const [shopName, setShopName] = useState("")
  const [description, setDescription] = useState("")
  const [portfolioUrl, setPortfolioUrl] = useState("")
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isSessionPending) return
    if (!user) {
      router.replace("/login")
    }
  }, [isSessionPending, router, user])

  useEffect(() => {
    if (isSessionPending || role !== "buyer" || !buyerEmail) return

    const controller = new AbortController()
    let active = true

    async function loadApplication() {
      setIsLoadingApplication(true)
      setApplicationError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/seller-applications/mine?email=${encodeURIComponent(buyerEmail)}`,
          { signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              `Could not load your application (${response.status}).`,
          )
        }

        if (!active) return
        setApplication(
          payload && typeof payload === "object"
            ? (payload as SellerApplication)
            : null,
        )
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setApplication(null)
        setApplicationError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your application. Please try again.",
        )
      } finally {
        if (active) setIsLoadingApplication(false)
      }
    }

    void loadApplication()

    return () => {
      active = false
      controller.abort()
    }
  }, [buyerEmail, isSessionPending, reloadKey, role])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || role !== "buyer" || !buyerEmail) return

    const nextErrors: FormErrors = {}
    const trimmedShopName = shopName.trim()
    const trimmedDescription = description.trim()
    const trimmedPortfolioUrl = portfolioUrl.trim()

    if (!trimmedShopName) {
      nextErrors.shopName = "Shop name is required."
    }
    if (!trimmedDescription) {
      nextErrors.description = "Please describe what you plan to sell."
    }
    if (trimmedPortfolioUrl && !isValidHttpUrl(trimmedPortfolioUrl)) {
      nextErrors.portfolioUrl = "Enter a valid http(s) portfolio URL."
    }

    setFormErrors(nextErrors)
    setFormError("")
    setSuccessMessage("")

    if (Object.keys(nextErrors).length > 0) {
      const message = "Please fix the highlighted fields before submitting."
      setFormError(message)
      toast.error(message)
      return
    }

    setIsSubmitting(true)

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/seller-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: buyerEmail,
          shopName: trimmedShopName,
          description: trimmedDescription,
          portfolioUrl: trimmedPortfolioUrl,
        }),
      })
      const payload = (await response.json().catch(() => null)) as
        | (SellerApplication & { message?: string })
        | null

      if (!response.ok || !payload) {
        const fallbackMessage =
          response.status === 409
            ? "You already have a pending or approved seller application."
            : "Could not submit your application. Please try again."
        throw new Error(payload?.message || fallbackMessage)
      }

      const successMessage =
        "Your seller application was submitted and is awaiting admin review."
      setApplication(payload)
      setSuccessMessage(successMessage)
      toast.success(successMessage)
      setShopName("")
      setDescription("")
      setPortfolioUrl("")
      setFormErrors({})
    } catch (submitError) {
      const errorMessage =
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your application. Please try again."
      setFormError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const normalizedStatus = (application?.status || "").trim().toLowerCase()

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-[10.5px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
          Sell on PixelMart
        </p>
        <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[38px]">
          Become a Seller
        </h1>
        <p className="mt-3 text-[14px] leading-7 text-[#667187]">
          Apply to open your own PixelMart storefront. Once an admin approves
          your application, your buyer account is upgraded to a seller account
          and you can start publishing digital products.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="space-y-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon
            return (
              <Card
                key={benefit.title}
                className="rounded-2xl border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_32px_-28px_rgba(15,23,42,0.35)] ring-0"
              >
                <CardContent className="flex items-start gap-3.5 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                    <Icon
                      aria-hidden="true"
                      className="size-[18px]"
                      strokeWidth={1.9}
                    />
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold tracking-[-0.01em] text-[#101828]">
                      {benefit.title}
                    </h2>
                    <p className="mt-1 text-[12.5px] leading-5 text-[#667187]">
                      {benefit.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div>
          {isSessionPending ? (
            <ApplicationSkeleton />
          ) : isGuest ? (
            <Card className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
              <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
                <Loader2
                  aria-hidden="true"
                  className="size-6 animate-spin text-[#5b3df2]"
                />
                <p className="mt-4 text-[13.5px] text-[#667187]">
                  Redirecting to login…
                </p>
              </CardContent>
            </Card>
          ) : role === "buyer" && isLoadingApplication ? (
            <ApplicationSkeleton />
          ) : role === "seller" ? (
            <Card className="rounded-[22px] border border-emerald-200 bg-white py-0 shadow-none ring-0">
              <CardContent className="p-6 sm:p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <BadgeCheck aria-hidden="true" className="size-6" />
                </span>
                <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.025em] text-[#101828]">
                  You already have seller access
                </h2>
                <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
                  Your account is already a seller account. Manage your
                  products, sales, and earnings from the seller dashboard.
                </p>
                <Button
                  render={<Link href="/dashboard/seller" />}
                  nativeButton={false}
                  className="mt-5 h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white hover:bg-[#4f32e9]"
                >
                  Go to Seller Dashboard
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </CardContent>
            </Card>
          ) : role === "admin" ? (
            <Card className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-none ring-0">
              <CardContent className="p-6 sm:p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
                  <ShieldCheck aria-hidden="true" className="size-6" />
                </span>
                <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.025em] text-[#101828]">
                  Admin accounts already manage the marketplace
                </h2>
                <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
                  You review seller applications and moderate products from the
                  admin dashboard. No seller application is needed.
                </p>
                <Button
                  render={<Link href="/dashboard/admin" />}
                  nativeButton={false}
                  className="mt-5 h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white hover:bg-[#4f32e9]"
                >
                  Go to Admin Dashboard
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </CardContent>
            </Card>
          ) : applicationError ? (
            <Card className="rounded-[22px] border border-red-200 bg-red-50/60 py-0 shadow-none ring-0">
              <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
                  <AlertCircle aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 text-[16px] font-bold text-[#1c2638]">
                  Could not load your application
                </h2>
                <p
                  role="alert"
                  className="mt-1.5 max-w-md text-[12.5px] leading-5 text-red-700"
                >
                  {applicationError}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReloadKey((current) => current + 1)}
                  className="mt-5 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc]"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Try again
                </Button>
              </CardContent>
            </Card>
          ) : normalizedStatus === "pending" ? (
            <Card className="rounded-[22px] border border-amber-200 bg-white py-0 shadow-none ring-0">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                    <Clock3 aria-hidden="true" className="size-6" />
                  </span>
                  <StatusBadge status="pending" />
                </div>
                <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.025em] text-[#101828]">
                  Application under review
                </h2>
                <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
                  Thanks{user?.name ? `, ${user.name.trim().split(/\s+/)[0]}` : ""}
                  . An admin is reviewing your seller application. We will
                  upgrade your account to a seller as soon as it is approved.
                </p>
                {successMessage ? (
                  <p
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12.5px] font-medium text-emerald-800"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    <span>{successMessage}</span>
                  </p>
                ) : null}
                <dl className="mt-5 space-y-2.5 rounded-xl border border-[#f0f2f8] bg-[#fbfcff] p-4 text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold text-[#667187]">Shop name</dt>
                    <dd className="font-bold text-[#1c2638]">
                      {application?.shopName || "—"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold text-[#667187]">
                      Submitted
                    </dt>
                    <dd className="text-[#475467]">
                      {formatDate(application?.createdAt)}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          ) : normalizedStatus === "approved" ? (
            <Card className="rounded-[22px] border border-emerald-200 bg-white py-0 shadow-none ring-0">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <BadgeCheck aria-hidden="true" className="size-6" />
                  </span>
                  <StatusBadge status="approved" />
                </div>
                <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.025em] text-[#101828]">
                  Your seller application was approved
                </h2>
                <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
                  {application?.shopName || "Your shop"} is approved on
                  PixelMart. Your account has been upgraded to a seller — log
                  in again if the seller dashboard does not open immediately.
                </p>
                <Button
                  render={<Link href="/dashboard/seller" />}
                  nativeButton={false}
                  className="mt-5 h-10 gap-2 rounded-xl bg-[#5b3df2] px-4 text-[13px] font-bold text-white hover:bg-[#4f32e9]"
                >
                  Open Seller Dashboard
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_20px_46px_-34px_rgba(15,23,42,0.4)] ring-0">
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1eeff] text-[#5b3df2]">
                    <Upload aria-hidden="true" className="size-[18px]" />
                  </span>
                  <div>
                    <h2 className="text-[18px] font-extrabold tracking-[-0.02em] text-[#101828]">
                      Seller application
                    </h2>
                    <p className="mt-1 text-[13px] leading-5 text-[#667187]">
                      Tell us about your shop. Fields marked required must be
                      filled in before submission.
                    </p>
                  </div>
                </div>

                {normalizedStatus === "rejected" ? (
                  <p
                    role="note"
                    className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12.5px] leading-5 text-amber-800"
                  >
                    <XCircle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      Your previous application was rejected. You can update
                      your details and apply again below.
                    </span>
                  </p>
                ) : null}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <Label
                      htmlFor="shop-name"
                      className="text-[12px] font-bold text-[#344054]"
                    >
                      Shop name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="shop-name"
                      name="shopName"
                      value={shopName}
                      required
                      disabled={isSubmitting}
                      aria-invalid={Boolean(formErrors.shopName)}
                      onChange={(event) => {
                        setShopName(event.target.value)
                        if (formErrors.shopName) {
                          setFormErrors((current) => ({
                            ...current,
                            shopName: undefined,
                          }))
                        }
                      }}
                      placeholder="e.g. Nova Design Studio"
                      className="mt-1.5 h-10 rounded-xl border-[#dfe4ef] px-3.5 text-[13.5px]"
                    />
                    {formErrors.shopName ? (
                      <p className="mt-1.5 text-[11.5px] font-medium text-red-600">
                        {formErrors.shopName}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <Label
                      htmlFor="shop-description"
                      className="text-[12px] font-bold text-[#344054]"
                    >
                      Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="shop-description"
                      name="description"
                      rows={5}
                      value={description}
                      required
                      disabled={isSubmitting}
                      aria-invalid={Boolean(formErrors.description)}
                      onChange={(event) => {
                        setDescription(event.target.value)
                        if (formErrors.description) {
                          setFormErrors((current) => ({
                            ...current,
                            description: undefined,
                          }))
                        }
                      }}
                      placeholder="Describe the digital products you want to sell and your experience."
                      className="mt-1.5 min-h-28 rounded-xl border-[#dfe4ef] px-3.5 py-2.5 text-[13.5px] leading-6"
                    />
                    {formErrors.description ? (
                      <p className="mt-1.5 text-[11.5px] font-medium text-red-600">
                        {formErrors.description}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <Label
                      htmlFor="shop-portfolio"
                      className="text-[12px] font-bold text-[#344054]"
                    >
                      Portfolio URL{" "}
                      <span className="font-medium text-[#98a2b3]">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="shop-portfolio"
                      name="portfolioUrl"
                      type="url"
                      value={portfolioUrl}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(formErrors.portfolioUrl)}
                      onChange={(event) => {
                        setPortfolioUrl(event.target.value)
                        if (formErrors.portfolioUrl) {
                          setFormErrors((current) => ({
                            ...current,
                            portfolioUrl: undefined,
                          }))
                        }
                      }}
                      placeholder="https://your-portfolio.com"
                      className="mt-1.5 h-10 rounded-xl border-[#dfe4ef] px-3.5 text-[13.5px]"
                    />
                    {formErrors.portfolioUrl ? (
                      <p className="mt-1.5 text-[11.5px] font-medium text-red-600">
                        {formErrors.portfolioUrl}
                      </p>
                    ) : null}
                  </div>

                  {formError ? (
                    <p
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700"
                    >
                      <AlertCircle
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      <span>{formError}</span>
                    </p>
                  ) : null}

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-11 w-full gap-2 rounded-xl bg-[#5b3df2] text-[13.5px] font-bold text-white shadow-[0_12px_24px_-14px_rgba(91,61,242,0.85)] hover:bg-[#4f32e9] disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="size-4 animate-spin"
                        />
                        Submitting application…
                      </>
                    ) : (
                      <>
                        Submit application
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
