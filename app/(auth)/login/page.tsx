import type { Metadata } from "next"

import { AuthForm } from "@/components/auth-form"

export const metadata: Metadata = {
  title: "Log in — PixelMart",
  description:
    "Log in to your PixelMart account to access purchases, downloads, and your seller dashboard.",
}

export default function LoginPage() {
  return <AuthForm mode="login" />
}