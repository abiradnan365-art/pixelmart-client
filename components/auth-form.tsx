"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useId, useState, type FormEvent, type ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ImageIcon,
  LayoutDashboard,
  Lock,
  Mail,
  ShieldCheck,
  ShoppingBag,
  User,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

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
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const content = copy[mode]

  async function handleRegister(values: Record<string, FormDataEntryValue>) {
    const { error } = await authClient.signUp.email({
      name: String(values.name ?? "").trim(),
      email: String(values.email ?? "").trim(),
      password: String(values.password ?? ""),
      image: String(values.photoUrl ?? "").trim() || undefined,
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
                    <FormField
                      id={photoId}
                      name="photoUrl"
                      type="url"
                      label="Photo URL"
                      placeholder="https://example.com/your-photo.jpg"
                      autoComplete="url"
                      required
                      onInvalid={(event) =>
                        handleInvalid(
                          event,
                          event.currentTarget.validity.valueMissing
                            ? "Please enter a profile photo URL."
                            : "Enter a valid profile photo URL, including http:// or https://.",
                        )
                      }
                      icon={
                        <ImageIcon className="size-[17px]" strokeWidth={1.9} />
                      }
                      hint="Paste a hosted image URL for now. imgbb upload will be connected later."
                    />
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
                  disabled={isSubmitting}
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