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
  ArrowLeft,
  ImageIcon,
  ImagePlus,
  Info,
  Loader2,
  Save,
} from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

const PRODUCT_CATEGORIES = [
  "UI Kits",
  "Templates",
  "Graphics",
  "E-books",
  "Source Code",
] as const

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((category) => ({
  label: category,
  value: category,
}))

type FieldName =
  | "title"
  | "description"
  | "category"
  | "price"
  | "image"
  | "downloadFileUrl"

type FieldErrors = Partial<Record<FieldName, string>>

type EditableProduct = {
  _id: string
  title?: string
  description?: string
  category?: string
  price?: number | string
  image?: string
  downloadFileUrl?: string
  downloadUrl?: string
  tags?: string[]
  status?: string
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
}

const fieldClassName =
  "h-11 rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 md:text-sm"

const labelClassName = "text-[13px] leading-5 font-semibold text-[#273044]"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-[11.5px] leading-4 font-medium text-red-600"
    >
      {message}
    </p>
  )
}

function EditProductSkeleton() {
  return (
    <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-34px_rgba(15,23,42,0.42)] ring-0">
      <CardHeader className="px-6 pt-7 pb-0 sm:px-8">
        <Skeleton className="h-6 w-48 bg-[#edf0f7]" />
        <Skeleton className="mt-2 h-4 w-72 bg-[#edf0f7]" />
      </CardHeader>
      <CardContent className="space-y-5 px-6 py-7 sm:px-8">
        <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
        <Skeleton className="h-28 w-full rounded-xl bg-[#edf0f7]" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
          <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl bg-[#f0eef8]" />
        <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
        <Skeleton className="h-11 w-full rounded-xl bg-[#edf0f7]" />
      </CardContent>
      <CardFooter className="flex justify-end gap-3 border-t border-[#eef1f7] px-6 py-5 sm:px-8">
        <Skeleton className="h-10 w-24 rounded-xl bg-[#edf0f7]" />
        <Skeleton className="h-10 w-32 rounded-xl bg-[#e8e5ff]" />
      </CardFooter>
    </Card>
  )
}

export function EditProductForm({ productId }: { productId: string }) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const email = session?.user?.email?.trim() || ""
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [currentStatus, setCurrentStatus] = useState("")

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [price, setPrice] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [downloadFileUrl, setDownloadFileUrl] = useState("")
  const [tags, setTags] = useState("")

  const [uploadError, setUploadError] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [previewFailed, setPreviewFailed] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isSessionPending || !email) return

    const controller = new AbortController()
    let active = true

    async function loadProduct() {
      setIsLoading(true)
      setLoadError("")

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/products/mine/${encodeURIComponent(productId)}?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        )
        const data = (await response.json().catch(() => null)) as
          | (EditableProduct & { message?: string })
          | null

        if (!response.ok || !data) {
          throw new Error(
            data?.message || `Could not load product (${response.status}).`,
          )
        }

        if (!active) return
        setTitle(data.title || "")
        setDescription(data.description || "")
        setCategory(data.category || "")
        setPrice(
          data.price !== undefined && data.price !== null
            ? String(data.price)
            : "",
        )
        setImageUrl(data.image || "")
        setDownloadFileUrl(data.downloadFileUrl ?? data.downloadUrl ?? "")
        setTags(Array.isArray(data.tags) ? data.tags.join(", ") : "")
        setCurrentStatus(String(data.status || "pending").toLowerCase())
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setLoadError(
          err instanceof Error
            ? err.message
            : "Could not load product for editing.",
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadProduct()

    return () => {
      active = false
      controller.abort()
    }
  }, [email, isSessionPending, productId])

  function clearFieldError(field: FieldName) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploadError("")
    clearFieldError("image")

    if (!file.type.startsWith("image/")) {
      const message =
        "Please choose a valid image file (PNG, JPG, WebP, GIF)."
      setUploadError(message)
      toast.error(message)
      input.value = ""
      return
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
    if (!apiKey) {
      const message =
        "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to client/.env, or paste an image URL."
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
      toast.success("Thumbnail uploaded to imgbb.")
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Image upload failed. Please try again."
      setUploadError(message)
      toast.error(message)
    } finally {
      setIsUploading(false)
      input.value = ""
    }
  }

  function validate() {
    const nextErrors: FieldErrors = {}
    const numericPrice = Number(price)

    if (!title.trim()) nextErrors.title = "Product title is required."
    if (!description.trim())
      nextErrors.description = "Description is required."
    if (!category.trim()) nextErrors.category = "Please select a category."
    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Enter a valid price greater than 0."
    }
    if (!imageUrl.trim() || !isValidHttpUrl(imageUrl.trim())) {
      nextErrors.image = "Provide a valid http:// or https:// thumbnail URL."
    }
    if (!downloadFileUrl.trim() || !isValidHttpUrl(downloadFileUrl.trim())) {
      nextErrors.downloadFileUrl =
        "Provide a valid http:// or https:// download URL."
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isUploading || !email) return

    if (!validate()) {
      toast.error("Please fix the highlighted fields before submitting.")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            title: title.trim(),
            description: description.trim(),
            category: category.trim(),
            price: Number(price),
            image: imageUrl.trim(),
            thumbnail: imageUrl.trim(),
            downloadFileUrl: downloadFileUrl.trim(),
            tags: parseTags(tags),
          }),
        },
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to save product changes.")
      }

      toast.success(
        data?.sentBackToPending
          ? "Product updated and sent back to pending approval."
          : "Product updated successfully.",
      )
      router.push("/dashboard/seller/products")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the product.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSessionPending || (Boolean(email) && isLoading)) {
    return <EditProductSkeleton />
  }

  if (loadError || !email) {
    return (
      <Card className="border border-red-200 bg-red-50/70 py-0 shadow-none ring-0">
        <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
            <AlertCircle aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[17px] font-bold text-[#1c2638]">
            Cannot edit this product
          </h2>
          <p role="alert" className="mt-1.5 max-w-md text-[13px] text-red-700">
            {loadError || "Please sign in with your seller account."}
          </p>
          <Button
            render={<Link href="/dashboard/seller/products" />}
            nativeButton={false}
            variant="outline"
            className="mt-5 h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to My Products
          </Button>
        </CardContent>
      </Card>
    )
  }

  const trimmedImage = imageUrl.trim()
  const showImagePreview =
    Boolean(trimmedImage) && isValidHttpUrl(trimmedImage) && !previewFailed

  return (
    <Card className="border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-34px_rgba(15,23,42,0.42)] ring-0">
      <CardHeader className="px-6 pt-7 pb-0 sm:px-8">
        <CardTitle className="text-[20px] font-extrabold tracking-[-0.02em] text-[#101828]">
          Product Details
        </CardTitle>
        <CardDescription className="text-[13.5px] text-[#667187]">
          Update your listing information, thumbnail, pricing, or download file
          link.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-5 px-6 py-7 sm:px-8">
          <div
            role="note"
            className={cn(
              "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[13px] leading-5",
              currentStatus === "approved"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-[#dcd5fb] bg-[#f4f1ff] text-[#4733c4]",
            )}
          >
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              {currentStatus === "approved"
                ? "This product is currently approved. Editing an approved product sends it back to pending approval for admin review."
                : "Note: Editing an approved product sends it back to pending approval."}
            </span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-title" className={labelClassName}>
              Product Title
            </Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                clearFieldError("title")
              }}
              placeholder="e.g. Modern SaaS Dashboard UI Kit"
              aria-invalid={Boolean(errors.title)}
              className={fieldClassName}
            />
            <FieldError id="edit-title-error" message={errors.title} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description" className={labelClassName}>
              Description
            </Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                clearFieldError("description")
              }}
              placeholder="Describe what buyers receive, features, and included files…"
              rows={4}
              aria-invalid={Boolean(errors.description)}
              className="rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 py-2.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
            />
            <FieldError
              id="edit-description-error"
              message={errors.description}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-category" className={labelClassName}>
                Category
              </Label>
              <Select
                items={CATEGORY_OPTIONS}
                value={category}
                onValueChange={(value) => {
                  setCategory(value ?? "")
                  clearFieldError("category")
                }}
              >
                <SelectTrigger
                  id="edit-category"
                  aria-invalid={Boolean(errors.category)}
                  className="h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
                  {CATEGORY_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="rounded-lg py-2 text-[13px] text-[#1c2638] focus:bg-[#f1eeff] focus:text-[#5b3df2]"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError id="edit-category-error" message={errors.category} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-price" className={labelClassName}>
                Price (USD)
              </Label>
              <Input
                id="edit-price"
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => {
                  setPrice(event.target.value)
                  clearFieldError("price")
                }}
                placeholder="29.99"
                aria-invalid={Boolean(errors.price)}
                className={fieldClassName}
              />
              <FieldError id="edit-price-error" message={errors.price} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="edit-image" className={labelClassName}>
                Thumbnail Image
              </Label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isUploading || isSubmitting}
                  className="sr-only"
                  aria-label="Upload product thumbnail"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading || isSubmitting}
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
                      Upload to imgbb
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="relative flex aspect-[16/10] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8ebf5] bg-[#f7f5ff] sm:w-40">
                <ImageIcon
                  aria-hidden="true"
                  className="size-6 text-[#a5adc0]"
                />
                {showImagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- product thumbnails can use any hosted URL
                  <img
                    src={trimmedImage}
                    alt="Thumbnail preview"
                    className="absolute inset-0 size-full object-cover"
                    onError={() => setPreviewFailed(true)}
                  />
                ) : null}
              </div>

              <div className="flex-1 space-y-1.5">
                <Input
                  id="edit-image"
                  type="url"
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value)
                    setPreviewFailed(false)
                    setUploadError("")
                    clearFieldError("image")
                  }}
                  placeholder="https://i.ibb.co/..."
                  aria-invalid={Boolean(errors.image)}
                  className={fieldClassName}
                />
                <FieldError id="edit-image-error" message={errors.image} />
                {uploadError ? (
                  <p role="alert" className="text-[12px] font-medium text-red-600">
                    {uploadError}
                  </p>
                ) : null}
                <p className="text-[12px] text-[#7c8597]">
                  Upload a new image to imgbb or paste a hosted thumbnail URL.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-download-url" className={labelClassName}>
              Download File URL
            </Label>
            <Input
              id="edit-download-url"
              type="url"
              value={downloadFileUrl}
              onChange={(event) => {
                setDownloadFileUrl(event.target.value)
                clearFieldError("downloadFileUrl")
              }}
              placeholder="https://drive.google.com/..."
              aria-invalid={Boolean(errors.downloadFileUrl)}
              className={fieldClassName}
            />
            <FieldError
              id="edit-download-url-error"
              message={errors.downloadFileUrl}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-tags" className={labelClassName}>
              Tags{" "}
              <span className="font-normal text-[#8b94a7]">(optional)</span>
            </Label>
            <Input
              id="edit-tags"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="dashboard, figma, saas, nextjs"
              className={fieldClassName}
            />
            <p className="text-[12px] text-[#7c8597]">
              Separate tags with commas.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-end gap-3 border-t border-[#eef1f7] px-6 py-5 sm:px-8">
          <Button
            render={<Link href="/dashboard/seller/products" />}
            nativeButton={false}
            variant="outline"
            disabled={isSubmitting || isUploading}
            className="h-10 rounded-xl border-[#dfe4ef] px-4 text-[13px] font-semibold text-[#475467]"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="h-10 gap-2 rounded-xl bg-[#5b3df2] px-5 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9] disabled:opacity-60"
          >
            {isSubmitting ? (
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
        </CardFooter>
      </form>
    </Card>
  )
}
