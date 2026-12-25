"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LayoutDashboard, LogOut, Menu, UserRound, X, Zap } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type NavLink = {
  label: string
  href: string
}

const primaryLinks: readonly NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

function isPrimaryLinkActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/"
  if (href === "/explore") {
    return pathname === "/explore" || pathname.startsWith("/products/")
  }
  return pathname === href
}

const accountRoles = {
  buyer: { label: "Buyer", dashboardHref: "/dashboard/buyer" },
  seller: { label: "Seller", dashboardHref: "/dashboard/seller" },
  admin: { label: "Admin", dashboardHref: "/dashboard/admin" },
} as const

type AccountRole = keyof typeof accountRoles

type AccountUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
}

function resolveAccountRole(role?: string | null): AccountRole {
  const normalizedRole = role?.trim().toLowerCase()

  if (normalizedRole === "seller" || normalizedRole === "admin") {
    return normalizedRole
  }

  return "buyer"
}

function AuthActionsSkeleton({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return (
      <div
        role="status"
        aria-label="Loading account"
        className="flex items-center gap-3"
      >
        <span
          aria-hidden="true"
          className="h-11 flex-1 animate-pulse rounded-xl bg-[#edf0f7] motion-reduce:animate-none"
        />
        <span
          aria-hidden="true"
          className="h-11 flex-1 animate-pulse rounded-xl bg-[#e8e5ff] motion-reduce:animate-none"
        />
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-label="Loading account"
      className="flex items-center gap-3"
    >
      <span
        aria-hidden="true"
        className="h-9 w-[52px] animate-pulse rounded-full bg-[#edf0f7] motion-reduce:animate-none"
      />
      <span
        aria-hidden="true"
        className="h-9 w-[86px] animate-pulse rounded-[11px] bg-[#e8e5ff] motion-reduce:animate-none"
      />
    </div>
  )
}

function DashboardButton({
  role,
  mobile = false,
  onClick,
}: {
  role: AccountRole
  mobile?: boolean
  onClick?: () => void
}) {
  const config = accountRoles[role]

  return (
    <Link
      href={config.dashboardHref}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[#0d1526] font-bold tracking-[-0.01em] whitespace-nowrap text-white shadow-[0_10px_20px_-12px_rgba(13,21,38,0.75),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 outline-none hover:-translate-y-px hover:bg-[#18233a] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-0",
        mobile
          ? "h-11 w-full text-[14px]"
          : "h-10 px-3.5 text-[12.5px] xl:px-5 xl:text-[13px]"
      )}
    >
      {config.label} Dashboard
    </Link>
  )
}

function UserAvatar({
  image,
  name,
  className,
}: {
  image?: string | null
  name: string
  className?: string
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "U"

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#ebe7ff] text-[13px] font-extrabold text-[#5b3df2] ring-2 ring-[#eef1ff]",
        className
      )}
    >
      {initial}
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- profile photos can use any hosted URL
        <img
          src={image}
          alt=""
          className="absolute inset-0 size-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none"
          }}
        />
      ) : null}
    </span>
  )
}

function ProfileButton({
  user,
  role,
  isOpen,
  mobile = false,
  onClick,
}: {
  user: AccountUser
  role: AccountRole
  isOpen: boolean
  mobile?: boolean
  onClick: () => void
}) {
  const displayName = user.name?.trim() || "User"
  const roleLabel = accountRoles[role].label

  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center rounded-full border bg-white text-left shadow-[0_8px_22px_-16px_rgba(15,23,42,0.35)] transition-[border-color,box-shadow] duration-200 outline-none hover:border-[#cfd5e5] hover:shadow-[0_12px_26px_-16px_rgba(15,23,42,0.4)] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2",
        isOpen
          ? "border-[#bdb6f8] shadow-[0_12px_26px_-16px_rgba(91,61,242,0.4)]"
          : "border-[#e1e6f0]",
        mobile
          ? "h-12 w-full gap-3 py-1.5 pr-4 pl-1.5"
          : "h-11 gap-2.5 py-1 pr-3.5 pl-1 xl:pr-4"
      )}
    >
      <UserAvatar image={user.image} name={displayName} />
      <span className="flex min-w-0 flex-col items-start">
        <span
          className={cn(
            "block max-w-full truncate font-bold tracking-[-0.01em] text-[#0f172a]",
            mobile
              ? "text-[14px]"
              : "max-w-[64px] text-[13px] xl:max-w-[150px] xl:text-[13.5px]"
          )}
        >
          {displayName}
        </span>
        <span
          className={cn(
            "mt-0.5 block font-semibold text-[#5b3df2] capitalize",
            mobile ? "text-[12px]" : "text-[11px] xl:text-[11.5px]"
          )}
        >
          {roleLabel}
        </span>
      </span>
    </button>
  )
}

function ProfileMenu({
  user,
  role,
  isSigningOut,
  mobile = false,
  onNavigate,
  onSignOut,
}: {
  user: AccountUser
  role: AccountRole
  isSigningOut: boolean
  mobile?: boolean
  onNavigate: () => void
  onSignOut: () => void
}) {
  const config = accountRoles[role]
  const displayName = user.name?.trim() || "User"
  const displayEmail = user.email?.trim() || ""

  return (
    <div
      role="menu"
      aria-label="Account menu"
      className={cn(
        "rounded-2xl border border-[#e5e9f2] bg-white p-1.5 shadow-[0_22px_48px_-22px_rgba(15,23,42,0.3)]",
        mobile
          ? "mt-2 w-full"
          : "absolute top-[calc(100%+9px)] right-0 z-50 w-60"
      )}
    >
      <div className="px-3 py-2.5">
        <p className="truncate text-[13.5px] font-bold text-[#0f172a]">
          {displayName}
        </p>
        {displayEmail ? (
          <p className="mt-0.5 truncate text-[12px] font-medium text-[#667187]">
            {displayEmail}
          </p>
        ) : null}
      </div>
      <div className="my-1 h-px bg-[#eef1f7]" />
      <Link
        href="/profile"
        role="menuitem"
        onClick={onNavigate}
        className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-[#1c2638] transition-colors outline-none hover:bg-[#f4f5fb] hover:text-[#5b3df2] focus-visible:bg-[#f4f5fb] focus-visible:text-[#5b3df2]"
      >
        <UserRound
          aria-hidden="true"
          className="size-4 text-[#6f7b92]"
          strokeWidth={1.9}
        />
        My Profile
      </Link>
      <Link
        href={config.dashboardHref}
        role="menuitem"
        onClick={onNavigate}
        className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-[#1c2638] transition-colors outline-none hover:bg-[#f4f5fb] hover:text-[#5b3df2] focus-visible:bg-[#f4f5fb] focus-visible:text-[#5b3df2]"
      >
        <LayoutDashboard
          aria-hidden="true"
          className="size-4 text-[#6f7b92]"
          strokeWidth={1.9}
        />
        {config.label} Dashboard
      </Link>
      <div className="my-1 h-px bg-[#eef1f7]" />
      <button
        type="button"
        role="menuitem"
        onClick={onSignOut}
        disabled={isSigningOut}
        className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-semibold text-[#dc2626] transition-colors outline-none hover:bg-[#fff1f1] hover:text-[#b91c1c] focus-visible:bg-[#fff1f1] focus-visible:text-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut
          aria-hidden="true"
          className="size-4 text-[#dc2626]"
          strokeWidth={1.9}
        />
        {isSigningOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  )
}

function BrandMark() {
  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className="group flex shrink-0 items-center gap-[10px] rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-4"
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
      <span className="text-[21px] leading-none font-extrabold tracking-[-0.04em] text-[#0d1526]">
        Pixel<span className="text-[#5b3df2]">Mart</span>
      </span>
    </Link>
  )
}

function AiFinderBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center gap-[5px] rounded-[11px] bg-[#f4f0ff] px-2.5 text-[13px] font-semibold tracking-[-0.005em] text-[#5b3df2] transition-colors duration-200 hover:bg-[#ece5ff] xl:px-3",
        className
      )}
    >
      <Zap
        aria-hidden="true"
        className="size-[15px] fill-[#6b4df6] stroke-[#6b4df6]"
        strokeWidth="1.8"
      />
      AI Finder
    </span>
  )
}

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const user = session?.user
  const role = resolveAccountRole(user?.role)

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        setProfileOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  useEffect(() => {
    if (!profileOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Element)) return

      if (!event.target.closest("[data-profile-menu]")) {
        setProfileOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [profileOpen])

  function closeMobileMenu() {
    setOpen(false)
    setProfileOpen(false)
  }

  function toggleProfileMenu() {
    setProfileOpen((current) => !current)
  }

  async function handleSignOut() {
    if (isSigningOut) return

    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(error.message || "Could not log out. Please try again.")
        return
      }

      toast.success("Logged out successfully.")
      setProfileOpen(false)
      setOpen(false)
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not log out. Please try again.")
      // Keep the account menu open so the user can retry.
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-[#edf0f7] bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-full w-full max-w-[1264px] items-center justify-between gap-2 px-5 sm:px-8 lg:gap-3 lg:px-6 xl:gap-4">
        <BrandMark />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary"
          className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex xl:gap-1.5"
        >
          {primaryLinks.map((link) => {
            const active = isPrimaryLinkActive(link.href, pathname)

            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center rounded-[11px] px-2.5 text-[12.5px] tracking-[-0.005em] whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 xl:px-3.5 xl:text-[13.5px]",
                  active
                    ? "bg-[#eef1ff] font-semibold text-[#5b3df2]"
                    : "font-medium text-[#1c2638] hover:bg-[#f5f6fb] hover:text-[#0f172a]"
                )}
              >
                {link.label}
              </Link>
            )
          })}
          <Link
            href="/ai-finder"
            className="rounded-[11px] outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30"
          >
            <AiFinderBadge />
          </Link>
        </nav>

        {/* Desktop account actions */}
        <div className="hidden shrink-0 items-center lg:flex">
          {isPending ? (
            <AuthActionsSkeleton />
          ) : user ? (
            <div className="flex items-center gap-2 xl:gap-3">
              <DashboardButton role={role} />
              <div className="relative" data-profile-menu>
                <ProfileButton
                  user={user}
                  role={role}
                  isOpen={profileOpen}
                  onClick={toggleProfileMenu}
                />
                {profileOpen ? (
                  <ProfileMenu
                    user={user}
                    role={role}
                    isSigningOut={isSigningOut}
                    onNavigate={() => setProfileOpen(false)}
                    onSignOut={handleSignOut}
                  />
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-8">
              <Link
                href="/login"
                className="rounded-md text-[13.5px] font-semibold tracking-[-0.005em] text-[#1c2638] transition-colors duration-200 outline-none hover:text-[#5b3df2] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-4"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-[11px] bg-[#5b3df2] px-[18px] text-[13.5px] font-bold tracking-[-0.005em] text-white shadow-[0_7px_16px_-7px_rgba(91,61,242,0.8),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 outline-none hover:-translate-y-px hover:bg-[#4f32e9] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 focus-visible:ring-offset-2 active:translate-y-0"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => {
            setProfileOpen(false)
            setOpen((current) => !current)
          }}
          className="grid size-10 place-items-center rounded-[11px] border border-[#e7eaf3] bg-white text-[#172033] transition-colors outline-none hover:bg-[#f6f7fb] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 lg:hidden"
        >
          {open ? (
            <X aria-hidden="true" className="size-5" strokeWidth={2} />
          ) : (
            <Menu aria-hidden="true" className="size-5" strokeWidth={2} />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      <div
        id="mobile-navigation"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute top-full right-0 left-0 border-b border-[#edf0f7] bg-white transition-[max-height,opacity,box-shadow] duration-300 ease-out lg:hidden",
          open
            ? "max-h-[calc(100svh-64px)] overflow-y-auto opacity-100 shadow-[0_26px_44px_-26px_rgba(15,23,42,0.28)]"
            : "pointer-events-none max-h-0 overflow-hidden opacity-0"
        )}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex w-full max-w-[1264px] flex-col gap-1 px-5 pt-4 pb-6 sm:px-8"
        >
          {primaryLinks.map((link) => {
            const active = isPrimaryLinkActive(link.href, pathname)

            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMobileMenu}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center rounded-xl px-3.5 text-[15px] transition-colors",
                  active
                    ? "bg-[#eef1ff] font-semibold text-[#5b3df2]"
                    : "font-medium text-[#1c2638] hover:bg-[#f5f6fb]"
                )}
              >
                {link.label}
              </Link>
            )
          })}
          <Link
            href="/ai-finder"
            onClick={closeMobileMenu}
            className="mt-1 flex rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30"
          >
            <AiFinderBadge className="h-11 w-full justify-start text-[15px]" />
          </Link>

          <div className="my-3 h-px bg-[#edf0f7]" />

          {isPending ? (
            <AuthActionsSkeleton mobile />
          ) : user ? (
            <div className="flex flex-col gap-2.5">
              <DashboardButton role={role} mobile onClick={closeMobileMenu} />
              <div className="relative w-full" data-profile-menu>
                <ProfileButton
                  user={user}
                  role={role}
                  isOpen={profileOpen}
                  mobile
                  onClick={toggleProfileMenu}
                />
                {profileOpen ? (
                  <ProfileMenu
                    user={user}
                    role={role}
                    isSigningOut={isSigningOut}
                    mobile
                    onNavigate={closeMobileMenu}
                    onSignOut={handleSignOut}
                  />
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                onClick={closeMobileMenu}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#dfe4ef] text-[14px] font-semibold text-[#1c2638] transition-colors hover:bg-[#f6f7fb]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={closeMobileMenu}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#5b3df2] text-[14px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(91,61,242,0.8)] transition-colors hover:bg-[#4f32e9]"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
