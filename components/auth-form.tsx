"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ImageIcon,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type AuthMode = "login" | "register"

type AuthFormProps = {
  mode: AuthMode
}

const copy = {
  login: {
    title: "Welcome back",
    description:
      "Log in to access your purchases, downloads, and seller dashboard.",
    submit: "Log in",
    switchText: "New to PixelMart?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    title: "Create your account",
    description:
      "Join PixelMart to buy digital products or start selling your own work.",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
} as const

const features = [
  {
    icon: ShoppingBag,
    title: "Buy with confidence",
    description: "Secure checkout and instant access to your downloads.",
  },
  {
    icon: Wallet,
    title: "Sell your work",
    description: "Keep 90% of every sale and track earnings in one place.",
  },
  {
    icon: LayoutDashboard,
    title: "One simple dashboard",
    description: "Manage orders, products, reviews, and payouts easily.",
  },
] as const

type FormFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon: ReactNode
  hint?: string
  trailing?: ReactNode
}

function FormField({
  id,
  label,
  icon,
  hint,
  trailing,
  className,
  ...props
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[13px] leading-5 font-semibold text-[#273044]"
      >
        {label}
      </label>
      <div className="relative mt-2">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8a94a8]"
        >
          {icon}
        </span>
        <input
          id={id}
          className={cn(
            "h-12 w-full rounded-xl border border-[#dfe4ef] bg-[#fbfcff] pl-11 text-sm font-normal text-[#101828] transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus:border-[#b9aef8] focus:bg-white focus:ring-4 focus:ring-[#5b3df2]/10",
            trailing ? "pr-12" : "pr-4",
            className,
          )}
          {...props}
        />
        {trailing ? (
          <span className="absolute top-1/2 right-2 -translate-y-1/2">
            {trailing}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-1.5 text-[11.5px] leading-4 text-[#7d8799]">{hint}</p>
      ) : null}
    </div>
  )
}

function BrandMark() {
  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className="group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-4"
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
      <span className="text-[20px] leading-none font-extrabold tracking-[-0.04em] text-[#0d1526]">
        Pixel<span className="text-[#5b3df2]">Mart</span>
      </span>
    </Link>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.04 21.17 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.02A11.98 11.98 0 0 0 0 11.7c0 1.94.46 3.77 1.02 5.46l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.83 1.02 6.96l4.01 3.14c.98-2.94 3.73-5.35 6.97-5.35Z"
      />
    </svg>
  )
}

function AuthTabs({ mode }: AuthFormProps) {
  const tabs = [
    { label: "Login", href: "/login", value: "login" },
    { label: "Register", href: "/register", value: "register" },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#f2f3f9] p-1">
      {tabs.map((tab) => {
        const active = tab.value === mode

        return (
          <Link
            key={tab.value}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-[9px] text-[13px] font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40",
              active
                ? "bg-white text-[#0f172a] shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
                : "text-[#707b8f] hover:text-[#1d2939]",
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </div>
  )
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const formId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)
  const [photoUrl, setPhotoUrl] = useState("")
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [previewFailed, setPreviewFailed] = useState(false)
  const [status, setStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const content = copy[mode]

  const trimmedPhotoUrl = photoUrl.trim()
  const isValidPhotoUrl = (() => {
    if (!trimmedPhotoUrl) return false
    try {
      const parsed = new URL(trimmedPhotoUrl)
      return parsed.protocol === "http:" || parsed.protocol === "https:"
    } catch {
      return false
    }
  })()
  const canShowPhotoPreview = isValidPhotoUrl && !previewFailed

  async function handlePhotoFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setStatus(null)
    setUploadError("")

    const acceptedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"]
    if (!acceptedTypes.includes(file.type)) {
      const message = "Please choose a PNG, JPG, WebP, or GIF image."
      setUploadError(message)
      toast.error(message, { id: "auth-error" })
      input.value = ""
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const message = "Profile photo must be 5 MB or smaller."
      setUploadError(message)
      toast.error(message, { id: "auth-error" })
      input.value = ""
      return
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
    if (!apiKey) {
      const message =
        "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to client/.env, or paste an image URL below."
      setUploadError(message)
      toast.error(message, { id: "auth-error" })
      input.value = ""
      return
    }

    setIsUploadingPhoto(true)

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

      setPhotoUrl(uploadedUrl)
      setPreviewFailed(false)
      toast.success("Profile photo uploaded.")
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again."
      setUploadError(errorMessage)
      toast.error(errorMessage, { id: "auth-error" })
      input.value = ""
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  async function handleRegister(values: Record<string, FormDataEntryValue>) {
    const { error } = await authClient.signUp.email({
      name: String(values.name ?? "").trim(),
      email: String(values.email ?? "").trim(),
      password: String(values.password ?? ""),
      image: trimmedPhotoUrl,
    })

    if (error) {
      throw new Error(error.message || "Registration failed. Try again.")
    }
  }

  async function handleLogin(values: Record<string, FormDataEntryValue>) {
    const { error } = await authClient.signIn.email({
      email: String(values.email ?? "").trim(),
      password: String(values.password ?? ""),
      rememberMe: true,
    })

    if (error) {
      throw new Error(error.message || "Invalid email or password.")
    }
  }

  function handleInvalid(event: FormEvent<HTMLInputElement>, message: string) {
    event.preventDefault()
    setStatus({ type: "error", message })
    toast.error(message, { id: "auth-error" })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus(null)

    if (mode === "register") {
      if (isUploadingPhoto) {
        const message = "Please wait for your profile photo to finish uploading."
        setStatus({ type: "error", message })
        toast.error(message, { id: "auth-error" })
        return
      }

      if (!trimmedPhotoUrl) {
        const message =
          "Profile photo is required. Upload an image or paste an image URL."
        setUploadError(message)
        setStatus({ type: "error", message })
        toast.error(message, { id: "auth-error" })
        return
      }

      if (!isValidPhotoUrl) {
        const message =
          "Enter a valid profile photo URL, including http:// or https://."
        setUploadError(message)
        setStatus({ type: "error", message })
        toast.error(message, { id: "auth-error" })
        return
      }
    }

    setIsSubmitting(true)

    const values = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
    )

    try {
      if (mode === "register") {
        await handleRegister(values)
      } else {
        await handleLogin(values)
      }

      const successMessage =
        mode === "register"
          ? "Account created. Redirecting to homepage..."
          : "Login successful. Redirecting to homepage..."
      setStatus({
        type: "success",
        message: successMessage,
      })
      toast.success(successMessage)

      router.push("/")
      router.refresh()
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Try again."
      setStatus({
        type: "error",
        message: errorMessage,
      })
      toast.error(errorMessage, { id: "auth-error" })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setStatus(null)
    setIsGoogleSubmitting(true)

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })

      if (result?.error) {
        throw new Error(
          result.error.message || "Google sign-in failed. Try again.",
        )
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Google sign-in failed. Try again."
      setStatus({
        type: "error",
        message: errorMessage,
      })
      toast.error(errorMessage, { id: "auth-error" })
      setIsGoogleSubmitting(false)
    }
  }

  const emailId = `${formId}-email`
  const passwordId = `${formId}-password`
  const nameId = `${formId}-name`
  const photoId = `${formId}-photo`

  return (
    <main className="relative isolate min-h-svh overflow-hidden bg-[#f6f7fc] px-5 py-6 sm:px-8 lg:py-10">
      <div
        aria-hidden="true"
        className="absolute -top-40 -left-36 -z-10 size-[560px] rounded-full bg-[#6553ff] opacity-[0.07] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 bottom-0 -z-10 size-[520px] rounded-full bg-[#9b78ff] opacity-[0.08] blur-[140px]"
      />

      <div className="mx-auto flex w-full max-w-[1180px] flex-col">
        <header className="flex items-center justify-between gap-4">
          {/* <BrandMark /> */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-[13px] font-semibold text-[#5b6478] transition-colors outline-none hover:text-[#0f172a] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </header>

        <div className="mt-7 grid flex-1 overflow-hidden rounded-[26px] border border-[#e5e8f3] bg-white shadow-[0_28px_70px_-38px_rgba(25,35,80,0.35)] lg:mt-10 lg:grid-cols-[1.02fr_0.98fr]">
          <aside className="relative hidden overflow-hidden bg-[#0b1020] p-12 text-white lg:flex lg:flex-col">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(91,61,242,0.42),transparent_46%),radial-gradient(circle_at_100%_100%,rgba(122,62,237,0.3),transparent_44%)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:32px_32px]"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] text-[#cfc8ff]">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                PixelMart account
              </span>
              <h2 className="mt-6 max-w-[430px] text-[40px] leading-[1.05] font-extrabold tracking-[-0.035em]">
                One account. Every digital asset.
              </h2>
              <p className="mt-5 max-w-[390px] text-[14.5px] leading-7 text-[#9da8bd]">
                Buy templates, UI kits, source code, graphics, and e-books from
                independent creators — or turn your own work into income.
              </p>

              <ul className="mt-9 space-y-4">
                {features.map((feature) => (
                  <li key={feature.title} className="flex gap-3.5">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-[#c5bcff]">
                      <feature.icon
                        aria-hidden="true"
                        className="size-4"
                        strokeWidth={1.8}
                      />
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-semibold text-white">
                        {feature.title}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-5 text-[#8e9ab0]">
                        {feature.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-auto pt-10">
              <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-[#5b3df2]/20 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.03em] text-[#cfc8ff] uppercase">
                    Featured collection
                  </span>
                  <span className="text-[11px] text-[#7f8aa0]">01 / 04</span>
                </div>
                <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">
                  Figma UI Kits
                </p>
                <p className="mt-1 text-[12.5px] leading-5 text-[#8e9ab0]">
                  Production-ready dashboards, landing pages, and mobile
                  screens.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <span className="h-14 rounded-lg bg-[linear-gradient(135deg,#6553ff_0%,#8d72ff_100%)]" />
                  <span className="h-14 rounded-lg bg-[linear-gradient(135deg,#23304d_0%,#41557e_100%)]" />
                  <span className="h-14 rounded-lg bg-[linear-gradient(135deg,#d8d2ff_0%,#9d8dff_100%)]" />
                </div>
              </div>
            </div>
          </aside>

          <section className="px-6 py-9 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-[420px]">
              <AuthTabs mode={mode} />

              <h1 className="mt-8 text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-[#0f172a]">
                {content.title}
              </h1>
              <p className="mt-2.5 text-[13.5px] leading-6 text-[#667187]">
                {content.description}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                {mode === "register" ? (
                  <>
                    <FormField
                      id={nameId}
                      name="name"
                      type="text"
                      label="Full name"
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                      onInvalid={(event) =>
                        handleInvalid(event, "Please enter your full name.")
                      }
                      icon={<User className="size-[17px]" strokeWidth={1.9} />}
                    />
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor={photoId}
                          className="text-[13px] leading-5 font-semibold text-[#273044]"
                        >
                          Profile photo
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            onChange={handlePhotoFileChange}
                            disabled={
                              isUploadingPhoto ||
                              isSubmitting ||
                              isGoogleSubmitting
                            }
                            className="sr-only"
                            aria-label="Upload profile photo"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                              isUploadingPhoto ||
                              isSubmitting ||
                              isGoogleSubmitting
                            }
                            onClick={() => fileInputRef.current?.click()}
                            className="h-8 gap-1.5 rounded-lg border-[#dfe4ef] bg-white px-2.5 text-[12px] font-semibold text-[#344054] hover:bg-[#f4f5fb]"
                          >
                            {isUploadingPhoto ? (
                              <>
                                <Loader2
                                  aria-hidden="true"
                                  className="size-3.5 animate-spin"
                                />
                                Uploading…
                              </>
                            ) : (
                              <>
                                <ImagePlus
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                                Upload photo
                              </>
                            )}
                          </Button>
                          {trimmedPhotoUrl ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={
                                isUploadingPhoto ||
                                isSubmitting ||
                                isGoogleSubmitting
                              }
                              onClick={() => {
                                setPhotoUrl("")
                                setPreviewFailed(false)
                                setUploadError("")
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = ""
                                }
                              }}
                              className="h-8 gap-1 rounded-lg px-2 text-[12px] font-semibold text-[#667187] hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 aria-hidden="true" className="size-3.5" />
                              Remove
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {canShowPhotoPreview ? (
                        <div className="flex items-center gap-3 rounded-xl border border-[#dfe4ef] bg-[#fbfcff] p-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={trimmedPhotoUrl}
                            alt="Profile photo preview"
                            onError={() => setPreviewFailed(true)}
                            className="size-11 shrink-0 rounded-full border border-[#e5e8f3] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-semibold text-[#101828]">
                              Photo ready
                            </p>
                            <p className="truncate text-[11.5px] text-[#7d8799]">
                              {trimmedPhotoUrl}
                            </p>
                          </div>
                        </div>
                      ) : null}

                      <div className="relative">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8a94a8]"
                        >
                          <ImageIcon
                            className="size-[17px]"
                            strokeWidth={1.9}
                          />
                        </span>
                        <Input
                          id={photoId}
                          name="photoUrl"
                          type="url"
                          value={photoUrl}
                          onChange={(event) => {
                            setPhotoUrl(event.target.value)
                            setPreviewFailed(false)
                            setUploadError("")
                            setStatus(null)
                          }}
                          disabled={
                            isUploadingPhoto ||
                            isSubmitting ||
                            isGoogleSubmitting
                          }
                          placeholder="or paste image URL (https://...)"
                          autoComplete="url"
                          aria-invalid={Boolean(uploadError)}
                          className="h-12 w-full rounded-xl border border-[#dfe4ef] bg-[#fbfcff] pr-4 pl-11 text-sm font-normal text-[#101828] transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10"
                        />
                      </div>

                      {uploadError ? (
                        <p
                          role="alert"
                          className="text-[12px] font-medium text-[#b42318]"
                        >
                          {uploadError}
                        </p>
                      ) : (
                        <p className="text-[11.5px] leading-4 text-[#7d8799]">
                          Upload a PNG, JPG, WebP, or GIF (max 5 MB) or paste a
                          hosted image URL.
                        </p>
                      )}
                    </div>
                  </>
                ) : null}

                <FormField
                  id={emailId}
                  name="email"
                  type="email"
                  label="Email address"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  onInvalid={(event) =>
                    handleInvalid(
                      event,
                      event.currentTarget.validity.valueMissing
                        ? "Please enter your email address."
                        : "Enter a valid email address, such as you@example.com.",
                    )
                  }
                  icon={<Mail className="size-[17px]" strokeWidth={1.9} />}
                />

                <FormField
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  label="Password"
                  placeholder={
                    mode === "login" ? "Enter your password" : "Create a password"
                  }
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                  onInvalid={(event) =>
                    handleInvalid(
                      event,
                      mode === "register"
                        ? "Use at least 6 characters, including uppercase and lowercase letters."
                        : event.currentTarget.validity.valueMissing
                          ? "Please enter your password."
                          : "Password must be at least 6 characters.",
                    )
                  }
                  pattern={
                    mode === "register"
                      ? "(?=.*[a-z])(?=.*[A-Z]).{6,}"
                      : undefined
                  }
                  title={
                    mode === "register"
                      ? "Use at least 6 characters, including uppercase and lowercase letters."
                      : undefined
                  }
                  hint={
                    mode === "register"
                      ? "At least 6 characters, including uppercase and lowercase letters."
                      : undefined
                  }
                  icon={<Lock className="size-[17px]" strokeWidth={1.9} />}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="grid size-8 place-items-center rounded-lg text-[#7b8497] transition-colors outline-none hover:bg-[#eef0f8] hover:text-[#1d2939] focus-visible:ring-2 focus-visible:ring-[#5b3df2]/30"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="size-4" />
                      ) : (
                        <Eye aria-hidden="true" className="size-4" />
                      )}
                    </button>
                  }
                />

                <button
                  type="submit"
                  disabled={
                    isSubmitting || isGoogleSubmitting || isUploadingPhoto
                  }
                  className="group mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5b3df2] text-[14px] font-bold tracking-[-0.005em] text-white shadow-[0_10px_22px_-10px_rgba(91,61,242,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 outline-none hover:-translate-y-px hover:bg-[#4f32e9] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSubmitting
                    ? mode === "register"
                      ? "Creating account..."
                      : "Logging in..."
                    : content.submit}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#e5e8f3]" aria-hidden="true" />
                <span className="text-[12px] font-medium text-[#7b8497] uppercase">
                  or
                </span>
                <span className="h-px flex-1 bg-[#e5e8f3]" aria-hidden="true" />
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={
                  isSubmitting || isGoogleSubmitting || isUploadingPhoto
                }
                onClick={handleGoogleSignIn}
                className="h-12 w-full rounded-xl border-[#dfe4ef] bg-white text-[13.5px] font-semibold text-[#1d2939] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 hover:border-[#cfd6e5] hover:bg-[#f8f9fd] hover:text-[#0f172a] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/25"
              >
                {isGoogleSubmitting ? (
                  <>
                    <Loader2
                      aria-hidden="true"
                      className="size-4 animate-spin text-[#5b3df2]"
                    />
                    Redirecting to Google...
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    Continue with Google
                  </>
                )}
              </Button>

              {status ? (
                <p
                  role="status"
                  aria-live="polite"
                  className={cn(
                    "mt-4 rounded-xl border px-4 py-3 text-[12.5px] leading-5",
                    status.type === "success"
                      ? "border-[#cfe9dc] bg-[#f1fbf5] text-[#166534]"
                      : "border-[#f3caca] bg-[#fff5f5] text-[#b42318]",
                  )}
                >
                  {status.message}
                </p>
              ) : null}

              <p className="mt-7 text-center text-[13px] text-[#687387]">
                {content.switchText}{" "}
                <Link
                  href={content.switchHref}
                  className="font-semibold text-[#5b3df2] underline-offset-4 transition-colors hover:text-[#4b2ee0] hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3df2]/40"
                >
                  {content.switchLabel}
                </Link>
              </p>
            </div>
          </section>
        </div>

        <p className="mt-6 text-center text-[11.5px] text-[#8b94a7]">
          © 2026 PixelMart Inc. All rights reserved.
        </p>
      </div>
    </main>
  )
}