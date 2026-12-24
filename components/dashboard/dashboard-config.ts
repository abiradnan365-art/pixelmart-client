import {
  CreditCard,
  Download,
  Heart,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type DashboardRole = "buyer" | "seller" | "admin"

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
  excludedPrefixes?: readonly string[]
}

export type DashboardStat = {
  label: string
  icon: LucideIcon
}

export type DashboardRoleConfig = {
  label: string
  href: string
  description: string
  note: string
  nav: readonly DashboardNavItem[]
  stats: readonly DashboardStat[]
}

export type DashboardSection = {
  title: string
  description: string
  emptyTitle: string
  emptyDescription: string
  icon: LucideIcon
}

export const dashboardConfig = {
  buyer: {
    label: "Buyer",
    href: "/dashboard/buyer",
    description:
      "Keep track of your purchases, downloads, wishlist, and reviews in one place.",
    note:
      "Purchases, downloads, and saved items stay synced with your account.",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/buyer",
        icon: LayoutDashboard,
        exact: true,
      },
      { title: "Orders", href: "/dashboard/buyer/orders", icon: ShoppingBag },
      { title: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
      { title: "Reviews", href: "/dashboard/buyer/reviews", icon: Star },
      { title: "Profile", href: "/profile", icon: UserRound, exact: true },
    ],
    stats: [
      { label: "Total Purchases", icon: ShoppingBag },
      { label: "Downloads", icon: Download },
      { label: "Wishlist Items", icon: Heart },
      { label: "Reviews Written", icon: Star },
    ],
  },
  seller: {
    label: "Seller",
    href: "/dashboard/seller",
    description:
      "Manage your storefront, track sales, and keep an eye on your earnings.",
    note: "New and edited products go live after admin approval.",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/seller",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        title: "Add Product",
        href: "/dashboard/seller/products/add",
        icon: Plus,
        exact: true,
      },
      {
        title: "My Products",
        href: "/dashboard/seller/products",
        icon: Package,
        excludedPrefixes: ["/dashboard/seller/products/add"],
      },
      { title: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
      { title: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
      {
        title: "Reviews Received",
        href: "/dashboard/seller/reviews",
        icon: Star,
      },
      {
        title: "Profile & Settings",
        href: "/profile",
        icon: Settings,
        exact: true,
      },
    ],
    stats: [
      { label: "Products", icon: Package },
      { label: "Total Sales", icon: TrendingUp },
      { label: "Net Earnings", icon: Wallet },
      { label: "Reviews Received", icon: Star },
    ],
  },
  admin: {
    label: "Admin",
    href: "/dashboard/admin",
    description:
      "Moderate the marketplace and keep users, sellers, products, orders, payments, and reviews moving.",
    note:
      "Moderation changes update the marketplace as soon as they are saved.",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
        exact: true,
      },
      { title: "Users", href: "/dashboard/admin/users", icon: Users },
      { title: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
      { title: "Products", href: "/dashboard/admin/products", icon: Package },
      { title: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
      {
        title: "Payments",
        href: "/dashboard/admin/payments",
        icon: CreditCard,
      },
      { title: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    ],
    stats: [
      { label: "Total Users", icon: Users },
      { label: "Pending Sellers", icon: Store },
      { label: "Products", icon: Package },
      { label: "Orders", icon: ShoppingBag },
      { label: "Payments", icon: CreditCard },
      { label: "Reviews", icon: Star },
    ],
  },
} satisfies Record<DashboardRole, DashboardRoleConfig>

export const dashboardSections = {
  "/dashboard/buyer/orders": {
    title: "My Orders",
    description: "Review your PixelMart purchases and order status.",
    emptyTitle: "No orders yet",
    emptyDescription:
      "Completed purchases will appear here with their download links.",
    icon: ShoppingBag,
  },
  "/dashboard/buyer/wishlist": {
    title: "My Wishlist",
    description: "Keep the products you love close by for later.",
    emptyTitle: "Your wishlist is empty",
    emptyDescription:
      "Tap the heart on any approved product to save it here for later.",
    icon: Heart,
  },
  "/dashboard/buyer/reviews": {
    title: "My Reviews",
    description: "Manage the reviews you leave on products you purchased.",
    emptyTitle: "No reviews yet",
    emptyDescription:
      "Reviews you write for purchased products will appear here.",
    icon: Star,
  },
  "/dashboard/seller/products": {
    title: "My Products",
    description: "Manage the digital products in your storefront.",
    emptyTitle: "No products yet",
    emptyDescription:
      "Use Add Product to list your first digital product for admin review.",
    icon: Package,
  },
  "/dashboard/seller/sales": {
    title: "Sales",
    description: "Track orders and sales across your storefront.",
    emptyTitle: "No sales yet",
    emptyDescription:
      "Sales activity will appear here when buyers start purchasing your products.",
    icon: TrendingUp,
  },
  "/dashboard/seller/earnings": {
    title: "Earnings",
    description: "See gross sales, platform commission, and net earnings.",
    emptyTitle: "No earnings yet",
    emptyDescription:
      "Earnings and payout details will appear here after your first completed sale.",
    icon: Wallet,
  },
  "/dashboard/seller/reviews": {
    title: "Reviews",
    description: "See what buyers are saying about your products.",
    emptyTitle: "No reviews yet",
    emptyDescription:
      "Reviews from buyers who purchased your products will appear here.",
    icon: Star,
  },
  "/dashboard/admin/users": {
    title: "Users",
    description: "Manage buyer and seller accounts across PixelMart.",
    emptyTitle: "No users to display",
    emptyDescription:
      "Buyer, seller, and admin accounts will appear here once users register.",
    icon: Users,
  },
  "/dashboard/admin/sellers": {
    title: "Seller Applications",
    description: "Review and manage applications from PixelMart sellers.",
    emptyTitle: "No applications yet",
    emptyDescription:
      "New seller applications will appear here for review.",
    icon: Store,
  },
  "/dashboard/admin/products": {
    title: "Products",
    description: "Moderate products submitted by sellers.",
    emptyTitle: "No products to review",
    emptyDescription:
      "Seller products will appear here for moderation.",
    icon: Package,
  },
  "/dashboard/admin/orders": {
    title: "Orders",
    description: "Monitor orders and fulfillment across the marketplace.",
    emptyTitle: "No orders yet",
    emptyDescription:
      "Marketplace orders will appear here as buyers complete checkout.",
    icon: ShoppingBag,
  },
  "/dashboard/admin/payments": {
    title: "Payments",
    description: "Review payment records and payout status.",
    emptyTitle: "No payments yet",
    emptyDescription:
      "Payment records will appear here after buyers complete checkout.",
    icon: CreditCard,
  },
  "/dashboard/admin/reviews": {
    title: "Reviews",
    description: "Moderate product reviews from buyers.",
    emptyTitle: "No reviews yet",
    emptyDescription:
      "Buyer reviews will appear here once customers rate their purchases.",
    icon: Star,
  },
} satisfies Record<string, DashboardSection>

export type DashboardSectionPath = keyof typeof dashboardSections

export function resolveDashboardRole(role?: string | null): DashboardRole {
  const normalizedRole = role?.trim().toLowerCase()

  if (normalizedRole === "seller" || normalizedRole === "admin") {
    return normalizedRole
  }

  return "buyer"
}

export function getDashboardRoleFromPath(
  pathname: string,
): DashboardRole | null {
  const roleSegment = pathname.split("/")[2]

  if (
    roleSegment === "buyer" ||
    roleSegment === "seller" ||
    roleSegment === "admin"
  ) {
    return roleSegment
  }

  return null
}

export function isDashboardNavActive(
  pathname: string,
  item: DashboardNavItem,
) {
  if (
    item.excludedPrefixes?.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return false
  }

  if (item.exact) {
    return pathname === item.href
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
