"use client"

import { useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Store,
  X,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

type StatusFilter = "pending" | "approved" | "rejected" | "all"
type ModerationStatus = "approved" | "rejected"

type AdminSellerApplication = {
  _id: string
  applicantName?: string
  applicantEmail?: string
  shopName?: string
  description?: string
  portfolioUrl?: string
  status?: string
  createdAt?: string
}

type PendingAction = {
  application: AdminSellerApplication
  nextStatus: ModerationStatus
}

type ActionFeedback = {
  type: "success" | "error"
  message: string
}

const STATUS_TABS: readonly { label: string; value: StatusFilter }[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "All", value: "all" },
]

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

function getStatusMeta(status?: string) {
  const normalized = (status || "pending").trim().toLowerCase()

  if (normalized === "approved") {
    return {
      label: "approved",
      badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    }
  }

  if (normalized === "rejected") {
    return {
      label: "rejected",
      badgeClassName: "border-red-200 bg-red-50 text-red-700",
      dotClassName: "bg-red-500",
    }
  }

  if (normalized === "pending") {
    return {
      label: "pending",
      badgeClassName: "border-amber-200 bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500",
    }
  }

  return {
    label: normalized || "unknown",
    badgeClassName: "border-[#dfe4ef] bg-[#f7f8fc] text-[#667187]",
    dotClassName: "bg-[#98a2b3]",
  }
}

function ApplicationStatusBadge({ status }: { status?: string }) {
  const meta = getStatusMeta(status)

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[11px] font-bold capitalize",
        meta.badgeClassName,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", meta.dotClassName)}
      />
      {meta.label}
    </Badge>
  )
}

function AdminSellerApplicationsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading seller applications"
      className="space-y-3"
    >
      <span className="sr-only">Loading seller applications…</span>
      <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_14px_34px_-28px_rgba(15,23,42,0.35)] ring-0 md:block">
        <div className="space-y-4 p-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 bg-[#edf0f7]" />
                <Skeleton className="h-3 w-48 bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-4 w-32 bg-[#edf0f7]" />
              <Skeleton className="h-4 w-48 bg-[#edf0f7]" />
              <Skeleton className="h-6 w-20 rounded-full bg-[#edf0f7]" />
              <Skeleton className="h-8 w-36 rounded-lg bg-[#edf0f7]" />
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card
            key={index}
            className="border border-[#e8ebf5] bg-white py-0 shadow-none ring-0"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-[#edf0f7]" />
                  <Skeleton className="h-3 w-1/2 bg-[#edf0f7]" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full bg-[#edf0f7]" />
              </div>
              <Skeleton className="h-3 w-full bg-[#edf0f7]" />
              <Skeleton className="h-9 w-full rounded-xl bg-[#edf0f7]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function getEmptyStateCopy(status: StatusFilter) {
  if (status === "pending") {
    return {
      title: "No pending applications",
      description:
        "All seller applications have been reviewed. New applications from buyers will appear here.",
    }
  }
  if (status === "approved") {
    return {
      title: "No approved applications",
      description:
        "Approved seller applications will appear here for reference.",
    }
  }
  if (status === "rejected") {
    return {
      title: "No rejected applications",
      description:
        "Applications you reject will be listed here so buyers can apply again.",
    }
  }
  return {
    title: "No seller applications found",
    description:
      "No buyer has applied to become a seller on PixelMart yet.",
  }
}

function ConfirmationModal({
  action,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  action: PendingAction
  isSubmitting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const isApprove = action.nextStatus === "approved"
  const shopName = action.application.shopName?.trim() || "this shop"

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isSubmitting, onCancel])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/45 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSubmitting) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-seller-confirm-title"
        className="w-full max-w-md rounded-2xl border border-[#e3e7f1] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              isApprove
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600",
            )}
          >
            {isApprove ? (
              <CheckCircle2 aria-hidden="true" className="size-5" />
            ) : (
              <AlertCircle aria-hidden="true" className="size-5" />
            )}
          </span>
          <div>
            <h2
              id="admin-seller-confirm-title"
              className="text-[17px] font-bold tracking-[-0.02em] text-[#101828]"
            >
              {isApprove ? "Approve application?" : "Reject application?"}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#667187]">
              {isApprove
                ? `"${shopName}" will be approved and the applicant's account will be upgraded to a seller.`
                : `"${shopName}" will be rejected. The applicant can submit a new application later.`}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
            className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className={cn(
              "h-10 gap-2 rounded-xl px-4 text-[13px] font-bold text-white",
              isApprove
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-red-600 hover:bg-red-700",
            )}
          >
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Updating…
              </>
            ) : isApprove ? (
              "Confirm Approve"
            ) : (
              "Confirm Reject"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function AdminSellerApplicationsTable() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminEmail = session?.user?.email?.trim() || ""

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending")
  const [applications, setApplications] = useState<AdminSellerApplication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null)

  useEffect(() => {
    if (isSessionPending || !adminEmail) return

    const controller = new AbortController()
    let active = true

    async function loadApplications() {
      setIsLoading(true)
      setError("")

      try {
        const params = new URLSearchParams({
          email: adminEmail,
          status: statusFilter,
        })
        const response = await fetch(
          `${API_BASE_URL}/api/admin/seller-applications?${params.toString()}`,
          { method: "GET", signal: controller.signal },
        )
        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            (payload as { message?: string } | null)?.message ||
              "Failed to load seller applications.",
          )
        }

        if (!active) return
        setApplications(
          Array.isArray(payload)
            ? (payload as AdminSellerApplication[])
            : [],
        )
      } catch (loadError) {
        if (!active || controller.signal.aborted) return
        setApplications([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Something went wrong while loading seller applications.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadApplications()

    return () => {
      active = false
      controller.abort()
    }
  }, [adminEmail, isSessionPending, reloadKey, statusFilter])

  async function handleConfirmStatusChange() {
    if (!pendingAction || !adminEmail || isSubmitting) return

    const { application, nextStatus } = pendingAction
    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/seller-applications/${encodeURIComponent(application._id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: adminEmail, status: nextStatus }),
        },
      )
      const payload = (await response.json().catch(() => null)) as
        | { message?: string }
        | null

      if (!response.ok) {
        throw new Error(
          payload?.message || "Failed to update application status.",
        )
      }

      const shopName = application.shopName?.trim() || "Application"
      setPendingAction(null)
      setFeedback({
        type: "success",
        message:
          nextStatus === "approved"
            ? `"${shopName}" was approved. The applicant's account is now a seller.`
            : `"${shopName}" was rejected. The applicant can apply again later.`,
      })
      setReloadKey((current) => current + 1)
    } catch (submitError) {
      setPendingAction(null)
      setFeedback({
        type: "error",
        message:
          submitError instanceof Error
            ? submitError.message
            : "Failed to update application status.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const showLoading = isSessionPending || (Boolean(adminEmail) && isLoading)
  const emptyCopy = getEmptyStateCopy(statusFilter)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter seller applications by status"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#e3e7f1] bg-white p-1 shadow-[0_6px_16px_-14px_rgba(15,23,42,0.3)]"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setFeedback(null)
                  setStatusFilter(tab.value)
                }}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40",
                  isActive
                    ? "bg-[#5b3df2] text-white shadow-[0_8px_16px_-10px_rgba(91,61,242,0.85)]"
                    : "text-[#5c667a] hover:bg-[#f4f6fb] hover:text-[#101828]",
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={() => setReloadKey((current) => current + 1)}
          className="h-9 gap-1.5 rounded-xl border-[#dfe4ef] bg-white px-3.5 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#101828]"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-3.5", isLoading && "animate-spin")}
          />
          Refresh
        </Button>
      </div>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-medium",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800",
          )}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
            className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      ) : null}

      {showLoading ? (
        <AdminSellerApplicationsSkeleton />
      ) : error ? (
        <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
              <AlertCircle aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-[17px] font-bold text-[#1c2638]">
              Could not load applications
            </h2>
            <p role="alert" className="mt-1.5 max-w-md text-[13px] text-red-700">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReloadKey((current) => current + 1)}
              className="mt-5 h-9 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[12.5px] font-semibold text-[#475467]"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : applications.length === 0 ? (
        <Card className="border border-dashed border-[#dcd5fb] bg-white/75 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid size-13 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
              <Store aria-hidden="true" className="size-6" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
              {emptyCopy.title}
            </h2>
            <p className="mt-1.5 max-w-md text-[13px] leading-6 text-[#7c8597]">
              {emptyCopy.description}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden border border-[#e8ebf5] bg-white py-0 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.38)] ring-0 md:block">
            <Table aria-label="Seller applications">
              <TableHeader className="bg-[#f8f9fd]">
                <TableRow className="border-[#eef1f7] hover:bg-transparent">
                  <TableHead className="px-5 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Applicant
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Shop
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Description
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Portfolio
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Status
                  </TableHead>
                  <TableHead className="px-4 py-3.5 text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Date
                  </TableHead>
                  <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold tracking-[0.06em] text-[#667187] uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => {
                  const normalizedStatus = (application.status || "pending")
                    .trim()
                    .toLowerCase()
                  const isApproved = normalizedStatus === "approved"
                  const isRejected = normalizedStatus === "rejected"

                  return (
                    <TableRow
                      key={application._id}
                      className="border-[#eef1f7] hover:bg-[#fafbff]"
                    >
                      <TableCell className="px-5 py-3.5">
                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate text-[13.5px] font-bold text-[#101828]">
                            {application.applicantName?.trim() ||
                              "Unknown applicant"}
                          </p>
                          <p className="max-w-[200px] truncate text-[11.5px] text-[#667187]">
                            {application.applicantEmail?.trim() || "—"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <p
                          title={application.shopName}
                          className="max-w-[160px] truncate text-[13px] font-semibold text-[#1c2638]"
                        >
                          {application.shopName?.trim() || "Untitled shop"}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <p
                          title={application.description}
                          className="max-w-[240px] truncate text-[12.5px] text-[#667187]"
                        >
                          {application.description?.trim() || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        {application.portfolioUrl ? (
                          <a
                            href={application.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#5b3df2] hover:text-[#4f32e9]"
                          >
                            Visit
                            <ExternalLink
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </a>
                        ) : (
                          <span className="text-[12.5px] text-[#98a2b3]">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <ApplicationStatusBadge status={application.status} />
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[#667187]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays
                            aria-hidden="true"
                            className="size-3.5 text-[#98a2b3]"
                          />
                          {formatDate(application.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isApproved}
                            onClick={() =>
                              setPendingAction({
                                application,
                                nextStatus: "approved",
                              })
                            }
                            className="h-8 gap-1 rounded-lg bg-emerald-600 px-2.5 text-[12px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                          >
                            <Check aria-hidden="true" className="size-3.5" />
                            Approve
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isRejected}
                            onClick={() =>
                              setPendingAction({
                                application,
                                nextStatus: "rejected",
                              })
                            }
                            className="h-8 gap-1 rounded-lg border-red-200 bg-red-50/70 px-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 disabled:opacity-45"
                          >
                            <X aria-hidden="true" className="size-3.5" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>

          <div className="space-y-3 md:hidden">
            {applications.map((application) => {
              const normalizedStatus = (application.status || "pending")
                .trim()
                .toLowerCase()
              const isApproved = normalizedStatus === "approved"
              const isRejected = normalizedStatus === "rejected"

              return (
                <Card
                  key={application._id}
                  className="border border-[#e8ebf5] bg-white py-0 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.35)] ring-0"
                >
                  <CardContent className="space-y-3.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[#101828]">
                          {application.applicantName?.trim() ||
                            "Unknown applicant"}
                        </p>
                        <p className="truncate text-[12px] text-[#667187]">
                          {application.applicantEmail?.trim() || "—"}
                        </p>
                      </div>
                      <ApplicationStatusBadge status={application.status} />
                    </div>

                    <div>
                      <p className="text-[13px] font-bold text-[#1c2638]">
                        {application.shopName?.trim() || "Untitled shop"}
                      </p>
                      <p className="mt-1 line-clamp-3 text-[12.5px] leading-5 text-[#667187]">
                        {application.description?.trim() || "—"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef1f7] pt-3 text-[12.5px]">
                      {application.portfolioUrl ? (
                        <a
                          href={application.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#5b3df2] hover:text-[#4f32e9]"
                        >
                          Portfolio
                          <ExternalLink
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        </a>
                      ) : (
                        <span className="text-[#98a2b3]">No portfolio</span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[#667187]">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        {formatDate(application.createdAt)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isApproved}
                        onClick={() =>
                          setPendingAction({
                            application,
                            nextStatus: "approved",
                          })
                        }
                        className="h-9 gap-1.5 rounded-xl bg-emerald-600 text-[12.5px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                      >
                        <Check aria-hidden="true" className="size-3.5" />
                        Approve
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isRejected}
                        onClick={() =>
                          setPendingAction({
                            application,
                            nextStatus: "rejected",
                          })
                        }
                        className="h-9 gap-1.5 rounded-xl border-red-200 bg-red-50/70 text-[12.5px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-45"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {pendingAction ? (
        <ConfirmationModal
          action={pendingAction}
          isSubmitting={isSubmitting}
          onCancel={() => setPendingAction(null)}
          onConfirm={handleConfirmStatusChange}
        />
      ) : null}
    </div>
  )
}
