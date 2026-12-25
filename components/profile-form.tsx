"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  Save,
  Trash2,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

type AccountRole = "buyer" | "seller" | "admin"

const roleMeta: Record<
  AccountRole,
  { label: string; dashboardHref: string; badgeClassName: string }
> = {
  buyer: {
    label: "Buyer",
    dashboardHref: "/dashboard/buyer",
    badgeClassName: "border-[#dcd5fb] bg-[#f4f1ff] text-[#5b3df2]",
  },
  seller: {
    label: "Seller",
    dashboardHref: "/dashboard/seller",
    badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  admin: {
    label: "Admin",
    dashboardHref: "/dashboard/admin",
    badgeClassName: "border-amber-200 bg-amber-50 text-amber-800",
  },
}

const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

function resolveAccountRole(role?: string | null): AccountRole {
  const normalized = role?.trim().toLowerCase()
  if (normalized === "seller" || normalized === "admin") {
    return normalized
  }
  return "buyer"
}

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

function ProfileSkeleton() {
  return (
    <Card className="mx-auto max-w-2xl rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_20px_48px_-32px_rgba(15,23,42,0.35)] ring-0">
      <CardHeader className="px-6 pt-7 pb-0 sm:px-8">
        <Skeleton className="h-6 w-32 bg-[#edf0f7]" />
        <Skeleton className="mt-2 h-4 w-64 bg-[#edf0f7]" />
      </CardHeader>
      <CardContent className="space-y-6 px-6 py-7 sm:px-8">
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-full bg-[#eef0f8]" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40 bg-[#edf0f7]" />
            <Skeleton className="h-4 w-48 bg-[#edf0f7]" />
            <Skeleton className="h-6 w-16 rounded-full bg-[#f1eeff]" />
          </div>
        </div>
        <Separator className="bg-[#eef1f7]" />
        <div className="space-y-4">
          <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
          <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
          <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
        </div>
        <Skeleton className="h-11 w-36 rounded-xl bg-[#e8e5ff]" />
      </CardContent>
    </Card>
  )
}

function ProfileFormEditor({
  initialName,
  initialImage,
  email,
  role,
  feedback,
  setFeedback,
  onSaved,
}: {
  initialName: string
  initialImage: string
  email: string
  role: AccountRole
  feedback: { type: "success" | "error"; message: string } | null
  setFeedback: (
    next: { type: "success" | "error"; message: string } | null,
  ) => void
  onSaved: () => Promise<void>
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(initialName)
  const [imageUrl, setImageUrl] = useState(initialImage)
  const [previewFailed, setPreviewFailed] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    image?: string
  }>({})

  const roleConfig = roleMeta[role]
  const trimmedName = name.trim()
  const trimmedImage = imageUrl.trim()
  const avatarInitial =
    (trimmedName || initialName || "U").charAt(0).toUpperCase() || "U"
  const canShowPreview =
    Boolean(trimmedImage) && isValidHttpUrl(trimmedImage) && !previewFailed

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setFeedback(null)
    setUploadError("")
    setFieldErrors((current) => ({ ...current, image: undefined }))

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      const message = "Please choose a PNG, JPG, WebP, or GIF image."
      setUploadError(message)
      toast.error(message)
      input.value = ""
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      const message = "Profile image must be 5 MB or smaller."
      setUploadError(message)
      toast.error(message)
      input.value = ""
      return
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
    if (!apiKey) {
      const message =
        "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to client/.env, or paste an image URL below."
      setUploadError(message)
      toast.error(message)
      input.value = ""
      return
    }

    setIsUploading(true)

    try {
      const body = new FormData()
      body.append("image", file)

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          body,
        },
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.error?.message || "Image upload failed. Please try again.",
        )
      }

      const uploadedUrl = data?.data?.display_url || data?.data?.url
      if (typeof uploadedUrl !== "string" || !uploadedUrl) {
        throw new Error("imgbb did not return an image URL.")
      }

      setImageUrl(uploadedUrl)
      setPreviewFailed(false)
      setFeedback({
        type: "success",
        message: "Image uploaded. Click Save Changes to update your profile.",
      })
      toast.success("Image uploaded. Click Save Changes to update your profile.")
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again."
      setUploadError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsUploading(false)
      input.value = ""
    }
  }

  function validate() {
    const errors: { name?: string; image?: string } = {}

    if (!trimmedName) {
      errors.name = "Full name is required."
    }

    if (trimmedImage && !isValidHttpUrl(trimmedImage)) {
      errors.image = "Please enter a valid http:// or https:// image URL."
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving || isUploading) return

    setFeedback(null)
    setUploadError("")

    if (!validate()) {
      toast.error("Please fix the highlighted fields before saving.")
      return
    }

    setIsSaving(true)

    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      })

      if (error) {
        throw new Error(error.message || "Could not update your profile.")
      }

      await onSaved()
      setFeedback({
        type: "success",
        message: "Profile updated successfully.",
      })
      toast.success("Profile updated successfully.")
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong while saving your profile."
      setFeedback({
        type: "error",
        message: errorMessage,
      })
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="mx-auto max-w-2xl rounded-[22px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-34px_rgba(15,23,42,0.35)] ring-0">
      <CardHeader className="px-6 pt-7 pb-0 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.025em] text-[#0f172a]">
              <UserRound
                aria-hidden="true"
                className="size-5 text-[#5b3df2]"
              />
              My Profile
            </CardTitle>
            <CardDescription className="mt-1 text-[13.5px] text-[#667187]">
              Update your display name and profile picture across PixelMart.
            </CardDescription>
          </div>
          <Link
            href={roleConfig.dashboardHref}
            className="inline-flex h-9 items-center rounded-xl border border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-[12.5px] font-semibold text-[#344054] transition-colors hover:bg-[#f1f3f9] hover:text-[#101828]"
          >
            {roleConfig.label} Dashboard
          </Link>
        </div>
      </CardHeader>

      <CardContent className="px-6 py-7 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[#ebe7ff] text-[26px] font-extrabold text-[#5b3df2] ring-4 ring-[#f4f1ff]">
            <span>{avatarInitial}</span>
            {canShowPreview ? (
              // eslint-disable-next-line @next/next/no-img-element -- profile photos can use any hosted URL
              <img
                src={trimmedImage}
                alt={`${trimmedName || "User"} avatar preview`}
                className="absolute inset-0 size-full object-cover"
                onError={() => setPreviewFailed(true)}
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="truncate text-[18px] font-bold tracking-[-0.015em] text-[#0f172a]">
              {trimmedName || initialName || "User"}
            </h2>
            <p className="truncate text-[13.5px] text-[#667187]">{email}</p>
            <div className="pt-0.5">
              <Badge
                variant="outline"
                className={cn(
                  "h-6 rounded-full px-2.5 text-[11px] font-bold",
                  roleConfig.badgeClassName,
                )}
              >
                {roleConfig.label}
              </Badge>
            </div>
          </div>
        </div>

        <Separator className="my-6 bg-[#eef1f7]" />

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label
              htmlFor="profile-name"
              className="text-[12px] font-bold tracking-[0.03em] text-[#475467]"
            >
              Full Name
            </Label>
            <Input
              id="profile-name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFeedback(null)
                if (fieldErrors.name) {
                  setFieldErrors((current) => ({ ...current, name: undefined }))
                }
              }}
              placeholder="Enter your full name"
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.name)}
              className="h-11 rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-[14px] text-[#101828] placeholder:text-[#9aa3b5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
            />
            {fieldErrors.name ? (
              <p role="alert" className="text-[12.5px] font-medium text-red-600">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label
                htmlFor="profile-image-url"
                className="text-[12px] font-bold tracking-[0.03em] text-[#475467]"
              >
                Profile Image URL
              </Label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileChange}
                  disabled={isUploading || isSaving}
                  className="sr-only"
                  aria-label="Upload profile image"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading || isSaving}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 gap-1.5 rounded-lg border-[#dfe4ef] bg-white px-2.5 text-[12px] font-semibold text-[#344054] hover:bg-[#f4f5fb]"
                >
                  {isUploading ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="size-3.5 animate-spin"
                      />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <ImagePlus aria-hidden="true" className="size-3.5" />
                      Upload via imgbb
                    </>
                  )}
                </Button>
                {trimmedImage ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isUploading || isSaving}
                    onClick={() => {
                      setImageUrl("")
                      setPreviewFailed(false)
                      setUploadError("")
                      setFieldErrors((current) => ({
                        ...current,
                        image: undefined,
                      }))
                    }}
                    className="h-8 gap-1 rounded-lg px-2 text-[12px] font-semibold text-[#667187] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>

            <Input
              id="profile-image-url"
              name="image"
              type="url"
              value={imageUrl}
              onChange={(event) => {
                setImageUrl(event.target.value)
                setPreviewFailed(false)
                setUploadError("")
                setFeedback(null)
                if (fieldErrors.image) {
                  setFieldErrors((current) => ({
                    ...current,
                    image: undefined,
                  }))
                }
              }}
              placeholder="https://example.com/your-photo.jpg"
              aria-invalid={Boolean(fieldErrors.image)}
              className="h-11 rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-[14px] text-[#101828] placeholder:text-[#9aa3b5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
            />
            {fieldErrors.image ? (
              <p role="alert" className="text-[12.5px] font-medium text-red-600">
                {fieldErrors.image}
              </p>
            ) : null}
            {uploadError ? (
              <p role="alert" className="text-[12.5px] font-medium text-red-600">
                {uploadError}
              </p>
            ) : null}
            <p className="text-[12px] text-[#7c8597]">
              Paste a hosted image URL or upload a PNG, JPG, WebP, or GIF (max
              5 MB).
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="profile-email"
                className="flex items-center gap-1.5 text-[12px] font-bold tracking-[0.03em] text-[#475467]"
              >
                Email Address
                <Lock aria-hidden="true" className="size-3 text-[#98a2b3]" />
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                readOnly
                disabled
                className="h-11 cursor-not-allowed rounded-xl border-[#e8ebf5] bg-[#f4f6fb] px-3.5 text-[14px] text-[#667187]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="profile-role"
                className="flex items-center gap-1.5 text-[12px] font-bold tracking-[0.03em] text-[#475467]"
              >
                Account Role
                <Lock aria-hidden="true" className="size-3 text-[#98a2b3]" />
              </Label>
              <Input
                id="profile-role"
                type="text"
                value={roleConfig.label}
                readOnly
                disabled
                className="h-11 cursor-not-allowed rounded-xl border-[#e8ebf5] bg-[#f4f6fb] px-3.5 text-[14px] text-[#667187]"
              />
            </div>
          </div>

          {feedback ? (
            <div
              role={feedback.type === "error" ? "alert" : "status"}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[13px] font-medium",
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800",
              )}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <Button
              type="submit"
              disabled={isSaving || isUploading}
              className="h-11 gap-2 rounded-xl bg-[#5b3df2] px-6 text-[14px] font-bold text-white shadow-[0_12px_24px_-14px_rgba(91,61,242,0.85)] transition-all hover:bg-[#4f32e9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" className="size-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export function ProfileSettings() {
  const router = useRouter()
  const { data: session, isPending, refetch } = authClient.useSession()
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const user = session?.user

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login")
    }
  }, [isPending, router, user])

  if (isPending || !user) {
    return <ProfileSkeleton />
  }

  const role = resolveAccountRole(user.role)
  const initialName = user.name?.trim() || ""
  const initialImage = user.image?.trim() || ""
  const email = user.email?.trim() || ""

  return (
    <ProfileFormEditor
      key={user.id}
      initialName={initialName}
      initialImage={initialImage}
      email={email}
      role={role}
      feedback={feedback}
      setFeedback={setFeedback}
      onSaved={async () => {
        await refetch()
        router.refresh()
      }}
    />
  )
}
