import type { Metadata } from "next"

import { AuthForm } from "@/components/auth-form"

export const metadata: Metadata = {
  title: "Create account — PixelMart",
  description:
    "Create a PixelMart account to buy digital products or start selling your own work.",
}

export default function RegisterPage() {
  return <AuthForm mode="register" />
}