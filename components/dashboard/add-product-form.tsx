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
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Plus,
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
  | "downloadUrl"

type FieldErrors = Partial<Record<FieldName, string>>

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

const labelClassName =
  "text-[13px] leading-5 font-semibold text-[#273044]"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <p id={id} role="alert" className="mt-1.5 text-[11.5px] leading-4 font-medium text-red-600">
      {message}
    </p>
  )
}

export function AddProductForm() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const redirectTimerRef = useRef<number | null>(null)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [price, setPrice] = useState("")
  const [downloadUrl, setDownloadUrl] = useState("")
  const [tags, setTags] = useState("")

  const [previewUrl, setPreviewUrl] = useState("")
  const [fileName, setFileName] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [uploadError, setUploadError] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current)
      }
    }
  }, [])

  function clearFieldError(field: FieldName) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setFormError((current) => (current ? "" : current))
  }

  function clearImage() {
    setPreviewUrl("")
    setFileName("")
    setImageUrl("")
    setUploadError("")
    clearFieldError("image")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]

    if (!file) return
    setFormError("")

    if (!file.type.startsWith("image/")) {
      const message =
        "Please choose an image file (PNG, JPG, WebP, or GIF)."
      setUploadError(message)
      toast.error(message)
      setImageUrl("")
      setPreviewUrl("")
      setFileName("")
      input.value = ""
      return
    }

    setPreviewUrl(URL.createObjectURL(file))
    setFileName(file.name)
    setImageUrl("")
    setUploadError("")
    clearFieldError("image")

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

    if (!apiKey) {
      const message =
        "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to client/.env."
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
      toast.success("Thumbnail uploaded to imgbb.")
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again."
      setImageUrl("")
      setUploadError(message)
      toast.error(message)
      input.value = ""
    } finally {
      setIsUploading(false)
    }
  }

  function validate(values: {
    title: string
    description: string
    category: string
    price: string
    downloadUrl: string
  }) {
    const nextErrors: FieldErrors = {}

    if (!values.title) {
      nextErrors.title = "Title is required."
    }

    if (!values.description) {
      nextErrors.description = "Description is required."
    }

    if (!values.category) {
      nextErrors.category = "Select a category."
    }

    const numericPrice = Number(values.price)

    if (!values.price) {
      nextErrors.price = "Price is required."
    } else if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Price must be greater than 0."
    }

    if (isUploading) {
      nextErrors.image = "Wait for the image upload to finish."
    } else if (!imageUrl) {
      nextErrors.image = uploadError
        ? "Upload a thumbnail image successfully before submitting."
        : "Thumbnail image is required."
    }

    if (!values.downloadUrl) {
      nextErrors.downloadUrl = "Download file URL is required."
    } else if (!isValidHttpUrl(values.downloadUrl)) {
      nextErrors.downloadUrl = "Enter a valid http(s) download URL."
    }

    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting || isUploading) return

    const trimmedValues = {
      title: title.trim(),
      description: description.trim(),
      category,
      price: price.trim(),
      downloadUrl: downloadUrl.trim(),
    }

    const nextErrors = validate(trimmedValues)
    setErrors(nextErrors)
    setFormError("")
    setSuccessMessage("")

    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields before submitting.")
      toast.error("Please fix the highlighted fields before submitting.")
      return
    }

    if (isPending) {
      const message = "Checking your session. Please try again in a moment."
      setFormError(message)
      toast.error(message)
      return
    }

    const user = session?.user

    if (!user) {
      const message = "Your session has expired. Please log in again."
      setFormError(message)
      toast.error(message)
      return
    }

    if (user.role !== "seller") {
      const message = "Only seller accounts can add products."
      setFormError(message)
      toast.error(message)
      return
    }

    setIsSubmitting(true)

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedValues.title,
          description: trimmedValues.description,
          category: trimmedValues.category,
          price: Number(trimmedValues.price),
          image: imageUrl,
          downloadUrl: trimmedValues.downloadUrl,
          tags: parseTags(tags),
          sellerId: user.id,
          sellerName: user.name,
          sellerEmail: user.email,
        }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || `Could not add product (${response.status}).`,
        )
      }

      setSuccessMessage(
        "Product submitted for admin review. Redirecting to My Products…",
      )
      toast.success("Product submitted for admin review.")
      redirectTimerRef.current = window.setTimeout(() => {
        router.push("/dashboard/seller/products")
        router.refresh()
      }, 900)
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Could not add product. Please try again."
      setFormError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = isSubmitting || isUploading

  return (
    <section className="flex w-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8b94a7] uppercase">
            Seller dashboard
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold tracking-[-0.035em] text-[#0f172a] sm:text-[34px]">
            Add Product
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#667187]">
            List a new digital product in your storefront. New products are
            submitted as pending until an admin approves them.
          </p>
        </div>

        <Button
          render={<Link href="/dashboard/seller/products" />}
          nativeButton={false}
          variant="outline"
          className="h-10 gap-2 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          My Products
        </Button>
      </div>

      <Card className="mt-7 max-w-3xl border border-[#e8ebf5] bg-white py-0 shadow-[0_18px_44px_-36px_rgba(15,23,42,0.45)] ring-0">
        <CardHeader className="border-b border-[#eef1f7] px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <CardTitle className="text-[17px] font-bold tracking-[-0.02em] text-[#1c2638]">
            Product details
          </CardTitle>
          <CardDescription className="text-[12.5px] leading-5 text-[#7c8597]">
            All fields are required except tags. The thumbnail uploads to imgbb
            and the download URL stays as the buyer delivery link.
          </CardDescription>
        </CardHeader>

        <form noValidate onSubmit={handleSubmit}>
          <CardContent className="space-y-5 px-5 py-6 sm:px-7">
            <div className="space-y-2">
              <Label htmlFor="product-title" className={labelClassName}>
                Title
              </Label>
              <Input
                id="product-title"
                name="title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value)
                  clearFieldError("title")
                }}
                placeholder="e.g. Minimal SaaS Dashboard UI Kit"
                disabled={isBusy}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "product-title-error" : undefined}
                className={fieldClassName}
              />
              <FieldError id="product-title-error" message={errors.title} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-description" className={labelClassName}>
                Description
              </Label>
              <Textarea
                id="product-description"
                name="description"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  clearFieldError("description")
                }}
                placeholder="Describe what the buyer will receive and what makes this product useful."
                disabled={isBusy}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "product-description-error" : undefined
                }
                className="min-h-28 rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 py-2.5 text-sm text-[#101828] placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 md:text-sm"
              />
              <FieldError
                id="product-description-error"
                message={errors.description}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="product-category" className={labelClassName}>
                  Category
                </Label>
                <Select
                  items={CATEGORY_OPTIONS}
                  value={category || null}
                  onValueChange={(value) => {
                    setCategory(value ?? "")
                    clearFieldError("category")
                  }}
                  disabled={isBusy}
                >
                  <SelectTrigger
                    id="product-category"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                      errors.category ? "product-category-error" : undefined
                    }
                    className="h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-sm text-[#101828] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 data-placeholder:text-[#9aa3b5]"
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#e3e7f1] bg-white shadow-[0_20px_44px_-24px_rgba(15,23,42,0.35)]">
                    {PRODUCT_CATEGORIES.map((option) => (
                      <SelectItem
                        key={option}
                        value={option}
                        className="rounded-lg py-2 text-[13px] text-[#1c2638] focus:bg-[#f1eeff] focus:text-[#5b3df2]"
                      >
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError
                  id="product-category-error"
                  message={errors.category}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-price" className={labelClassName}>
                  Price
                </Label>
                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value)
                    clearFieldError("price")
                  }}
                  placeholder="e.g. 49"
                  disabled={isBusy}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={
                    errors.price ? "product-price-error" : "product-price-hint"
                  }
                  className={fieldClassName}
                />
                <p
                  id="product-price-hint"
                  className="text-[11.5px] leading-4 text-[#7d8799]"
                >
                  Enter the price as a number greater than 0.
                </p>
                <FieldError id="product-price-error" message={errors.price} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-thumbnail" className={labelClassName}>
                Thumbnail image
              </Label>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div
                  className={cn(
                    "relative flex h-40 w-full max-w-[260px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed bg-[#fbfcff]",
                    errors.image ? "border-red-300" : "border-[#d8dcf0]",
                  )}
                >
                  {previewUrl ? (
                    <div
                      role="img"
                      aria-label={`Thumbnail preview: ${fileName || "selected image"}`}
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url("${previewUrl}")` }}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-4 text-center text-[#8a94a8]">
                      <ImageIcon aria-hidden="true" className="size-7" />
                      <span className="text-[11.5px] font-medium">
                        Preview appears here
                      </span>
                    </div>
                  )}

                  {isUploading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/80 text-[12px] font-semibold text-[#5b3df2] backdrop-blur-[1px]">
                      <Loader2
                        aria-hidden="true"
                        className="size-5 animate-spin"
                      />
                      Uploading to imgbb…
                    </div>
                  ) : null}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <Input
                    ref={fileInputRef}
                    id="product-thumbnail"
                    name="thumbnail"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.image)}
                    aria-describedby={
                      errors.image
                        ? "product-thumbnail-error"
                        : "product-thumbnail-hint"
                    }
                    className="h-auto cursor-pointer rounded-xl border-[#dfe4ef] bg-[#fbfcff] py-2 pr-3 pl-2 text-[12px] text-[#5c667a] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f1eeff] file:px-3 file:py-1.5 file:text-[12px] file:font-semibold file:text-[#5b3df2] hover:border-[#cfd6e5]"
                  />

                  <p
                    id="product-thumbnail-hint"
                    className="text-[11.5px] leading-4 text-[#7d8799]"
                  >
                    Choose a PNG, JPG, WebP, or GIF image. It uploads to imgbb
                    before the product can be submitted.
                  </p>

                  {isUploading ? (
                    <p
                      role="status"
                      className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#5b3df2]"
                    >
                      <Loader2
                        aria-hidden="true"
                        className="size-3.5 animate-spin"
                      />
                      Uploading thumbnail…
                    </p>
                  ) : null}

                  {imageUrl && !isUploading ? (
                    <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald-700">
                      <CheckCircle2
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                      Thumbnail uploaded to imgbb
                    </p>
                  ) : null}

                  {uploadError ? (
                    <p
                      role="alert"
                      className="text-[11.5px] leading-4 font-medium text-red-600"
                    >
                      {uploadError}
                    </p>
                  ) : null}

                  <FieldError
                    id="product-thumbnail-error"
                    message={errors.image}
                  />

                  {previewUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearImage}
                      disabled={isBusy}
                      className="h-8 w-fit rounded-lg px-2.5 text-[11.5px] font-semibold text-[#6f7b92] hover:bg-[#f4f5fb] hover:text-[#1c2638]"
                    >
                      Remove image
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-download-url" className={labelClassName}>
                Download file URL
              </Label>
              <Input
                id="product-download-url"
                name="downloadUrl"
                type="url"
                value={downloadUrl}
                onChange={(event) => {
                  setDownloadUrl(event.target.value)
                  clearFieldError("downloadUrl")
                }}
                placeholder="https://example.com/your-product-file.zip"
                disabled={isBusy}
                aria-invalid={Boolean(errors.downloadUrl)}
                aria-describedby={
                  errors.downloadUrl
                    ? "product-download-url-error"
                    : "product-download-url-hint"
                }
                className={fieldClassName}
              />
              <p
                id="product-download-url-hint"
                className="text-[11.5px] leading-4 text-[#7d8799]"
              >
                Direct link to the downloadable file buyers receive after
                purchase.
              </p>
              <FieldError
                id="product-download-url-error"
                message={errors.downloadUrl}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-tags" className={labelClassName}>
                Tags{" "}
                <span className="font-normal text-[#8a94a8]">(optional)</span>
              </Label>
              <Input
                id="product-tags"
                name="tags"
                value={tags}
                onChange={(event) => {
                  setTags(event.target.value)
                  setFormError((current) => (current ? "" : current))
                }}
                placeholder="figma, dashboard, ui kit"
                disabled={isBusy}
                aria-describedby="product-tags-hint"
                className={fieldClassName}
              />
              <p
                id="product-tags-hint"
                className="text-[11.5px] leading-4 text-[#7d8799]"
              >
                Separate tags with commas.
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-stretch gap-3 border-t border-[#eef1f7] bg-[#fbfcff] px-5 py-4 sm:px-7">
            {formError ? (
              <div
                role="alert"
                className="w-full rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12.5px] leading-5 font-medium text-red-700"
              >
                {formError}
              </div>
            ) : null}

            {successMessage ? (
              <div
                role="status"
                className="flex w-full items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[12.5px] leading-5 font-medium text-emerald-800"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{successMessage}</span>
              </div>
            ) : null}

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11.5px] leading-4 text-[#7d8799]">
                Products stay hidden from the storefront until approved.
              </p>
              <div className="flex w-full items-center gap-2.5 sm:w-auto">
                <Button
                  render={<Link href="/dashboard/seller/products" />}
                  nativeButton={false}
                  variant="outline"
                  className="h-10 flex-1 rounded-xl border-[#dfe4ef] bg-white px-4 text-[13px] font-semibold text-[#475467] hover:bg-[#f7f8fc] hover:text-[#1c2638] sm:flex-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isBusy || Boolean(successMessage)}
                  className="h-10 flex-1 gap-2 rounded-xl bg-[#5b3df2] px-5 text-[13px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(61,36,206,0.95)] hover:bg-[#4f32e9] sm:flex-none"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      Adding product…
                    </>
                  ) : (
                    <>
                      <Plus aria-hidden="true" className="size-4" />
                      Add Product
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardFooter>
        </form>
      </Card>
    </section>
  )
}
