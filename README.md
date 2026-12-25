# PixelMart — Client

Frontend web application for **PixelMart**, a multi-vendor digital-products marketplace where sellers list downloadable digital assets (UI Kits, Templates, Graphics, E-books, and Source Code), buyers browse, purchase, download, and review products, and admins moderate users, seller applications, products, orders, payments, and reviews.

**Live Demo:** `https://your-pixelmart-client-url.vercel.app` *(placeholder — replace with deployed URL)*

---

## Features

- **Authentication & Role-Based Access (`buyer`, `seller`, `admin`)**
  - Email/password registration and login plus Google OAuth powered by **Better Auth** with the MongoDB adapter (`pixelmartdb` database, `user` collection).
  - New accounts default to the `buyer` role (`input: false` on registration).
  - Better Auth **JWT plugin** issues short-lived Bearer tokens with `email` and `role` claims; protected API calls automatically attach `Authorization: Bearer <token>` and retry once on `401`.
  - Route-level and role-aware dashboard guards on both frontend and backend.
- **Dynamic Homepage**
  - Hero search bar navigating to `/explore?search=...`, marketplace stats, Popular Categories, Featured Products (up to 6), Trending Products (by `totalSales`), Top Sellers, and Customer Reviews — all loaded dynamically from MongoDB.
- **Explore Products (`/explore`)**
  - Server-side search (title, description, tags), category filter, min/max USD price range, minimum star rating filter (`1+` to `5`), sorting (`newest`, `price-low`, `price-high`, `popular`), and pagination (`page`/`limit` + total count) synced with URL query parameters.
- **Product Details (`/products/[id]`)**
  - Full product info, seller details, related products from the same category, buyer wishlist toggle, role-aware **Buy Now** (Stripe Checkout for buyers, download access if already owned), and verified-purchaser reviews.
- **Stripe Checkout & Downloads**
  - Checkout sessions are created and verified on the backend in **USD**; `/payment/success` verifies the Stripe session and unlocks the product download link.
- **Wishlist & Reviews**
  - Buyers can save/remove approved products in their wishlist (`user.wishlist`), and buyers with a paid order can create, edit, and delete their review (1–5 stars + comment).
- **Gemini AI Product Finder (`/ai-finder`)**
  - Conversational product recommendation assistant backed by the server-side Gemini integration, returning up to 4 real approved products from the catalog.
- **Role Dashboards (shadcn/ui Sidebar)**
  - **Buyer (`/dashboard/buyer`):** Overview stats, Orders & Downloads, Wishlist, Reviews, Profile.
  - **Seller (`/dashboard/seller`):** Overview stats, Add Product (with imgbb thumbnail upload), My Products (edit/delete), Sales, Earnings (**10% platform commission / 90% net** in USD), Reviews Received, Profile & Settings.
  - **Admin (`/dashboard/admin`):** Overview stats & 30-day revenue chart, Users management, Seller Applications approval/rejection, Products moderation (approve/reject/feature/delete), Orders, Payments, Reviews moderation.
- **Static & Utility Pages**
  - `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/profile`, `/become-seller`, and a custom 404 page (`app/not-found.tsx`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI & Styling:** React 19, Tailwind CSS v4, shadcn/ui, `@base-ui/react`, `lucide-react`, `sonner` (toasts)
- **Authentication:** Better Auth (`better-auth`, `@better-auth/mongo-adapter`) + JWT plugin
- **Database (Auth):** MongoDB (`mongodb` official driver)

---

## Getting Started

### Prerequisites

- Node.js 20+
- A MongoDB Atlas cluster (shared `pixelmartdb` database with the Express backend)
- Running instance of the PixelMart Express server (defaults to `http://localhost:5000`)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file from the example:

   ```bash
   cp .env.example .env
   ```

3. Fill in `.env` with your MongoDB URI, Better Auth secret/URL, optional Google OAuth credentials, and imgbb API key.
4. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

---

## Environment Variables

| Variable | Required | Description | Example / Default |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend API | `http://localhost:5000` |
| `BETTER_AUTH_SECRET` | Yes | Secret used by Better Auth to sign sessions/tokens | `replace_with_a_long_random_secret` |
| `BETTER_AUTH_URL` | Yes | Public base URL of this Next.js app (used for Better Auth & JWT issuer/audience) | `http://localhost:3000` |
| `BETTER_AUTH_URI` | Yes | MongoDB connection string pointing to the same cluster as the server (`pixelmartdb`) | `mongodb+srv://user:pass@cluster.mongodb.net/pixelmartdb` |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID for social sign-in | `your_google_client_id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret for social sign-in | `your_google_client_secret` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional | imgbb API key for uploading product thumbnails and profile avatars | `your_imgbb_api_key` |

---

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `npm run dev` | Start Next.js development server |
| `build` | `npm run build` | Build production bundle |
| `start` | `npm run start` | Start production Next.js server |
| `lint` | `npm run lint` | Run ESLint |
| `typecheck` | `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `format` | `npm run format` | Format `.ts`/`.tsx` files with Prettier |

---

## Main Routes

- **Public:** `/`, `/explore`, `/products/[id]`, `/ai-finder`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/login`, `/register`
- **Authenticated:** `/profile`, `/become-seller`, `/payment/success`
- **Buyer Dashboard:** `/dashboard/buyer`, `/dashboard/buyer/orders`, `/dashboard/buyer/wishlist`, `/dashboard/buyer/reviews`
- **Seller Dashboard:** `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/add`, `/dashboard/seller/products/[id]/edit`, `/dashboard/seller/sales`, `/dashboard/seller/earnings`, `/dashboard/seller/reviews`
- **Admin Dashboard:** `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/sellers`, `/dashboard/admin/products`, `/dashboard/admin/orders`, `/dashboard/admin/payments`, `/dashboard/admin/reviews`
