import type { Metadata } from "next"
import Link from "next/link"

import {
  LegalList,
  LegalPage,
  type LegalSectionContent,
} from "@/components/legal-page"

export const metadata: Metadata = {
  title: "Terms & Conditions — PixelMart",
  description:
    "The terms and conditions for buying and selling digital products on PixelMart, including commissions, approvals, licenses, refunds, and AI Finder.",
}

const linkClassName = "font-semibold text-[#5b3df2] hover:underline"

const sections: readonly LegalSectionContent[] = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    content: (
      <>
        <p>
          These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to
          and use of PixelMart, including browsing the marketplace, creating an
          account, purchasing digital products, and selling products as a
          creator. By using PixelMart, you agree to these Terms and to our{" "}
          <Link href="/privacy" className={linkClassName}>
            Privacy Policy
          </Link>
          .
        </p>
        <p>
          If you do not agree with these Terms, please do not use the
          marketplace.
        </p>
      </>
    ),
  },
  {
    id: "marketplace",
    title: "The PixelMart marketplace",
    content: (
      <>
        <p>
          PixelMart is a multi-vendor marketplace that lets independent sellers
          offer downloadable digital products and lets buyers purchase them. We
          provide the storefront, search and discovery tools, Buyer, Seller, and
          Admin dashboards, moderation, and server-side checkout verification.
        </p>
        <p>
          Sellers are responsible for the products they list, including their
          descriptions, files, license terms, and support commitments. PixelMart
          may review, approve, reject, feature, unfeature, or remove any listing
          or content to keep the marketplace accurate, safe, and useful.
        </p>
      </>
    ),
  },
  {
    id: "accounts-and-roles",
    title: "Eligibility, accounts, and roles",
    content: (
      <>
        <p>
          PixelMart uses three account roles: Buyer, Seller, and Admin. When you
          use the marketplace, you agree that:
        </p>
        <LegalList
          items={[
            "You will provide accurate registration details, including your name, email address, and password, and keep your profile information up to date.",
            "Every new account starts as a Buyer. You may apply to become a Seller, and your role changes to Seller only after an admin approves your application.",
            "Administrators moderate users, seller applications, products, orders, payments, and reviews. Admin access is restricted to authorised PixelMart operators.",
            "You are responsible for keeping your password and account credentials confidential and for all activity that happens under your account.",
            "You must not share your account, try to bypass role checks, access another user's dashboard or data, or use PixelMart for unauthorised or unlawful activity.",
          ]}
        />
      </>
    ),
  },
  {
    id: "buying",
    title: "Buying products",
    content: (
      <>
        <p>
          Products on PixelMart are digital downloads offered by independent
          sellers. Only products approved by an admin appear publicly on the
          homepage, Explore Products, and product detail pages.
        </p>
        <LegalList
          items={[
            "You need a Buyer account to purchase. Guests can browse and search, but they are redirected to Login before checkout.",
            "Prices are displayed in US dollars (USD) unless a different currency is shown at checkout. The final amount and payment method are presented before you confirm payment.",
            "When you choose Buy Now, checkout is initiated through our payment provider and verified on the server. An order is created only after the payment is confirmed.",
            "After a successful purchase, eligible products appear in Buyer Dashboard → Orders with download access. You can also leave one review per purchased product.",
          ]}
        />
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments and order confirmation",
    content: (
      <>
        <p>
          Payments are processed through a third-party payment provider.
          PixelMart verifies payment status with server-side checks; the
          frontend is never trusted as proof of payment.
        </p>
        <p>
          When a payment is confirmed, PixelMart creates the corresponding order
          and payment records, increases the product&apos;s total sales, accrues
          the seller&apos;s earnings, and grants the buyer download access. If a
          payment fails, is cancelled, or cannot be verified, no paid order is
          created, no download access is granted, and you may try checkout
          again.
        </p>
      </>
    ),
  },
  {
    id: "licenses-and-downloads",
    title: "Licenses and downloads",
    content: (
      <>
        <LegalList
          items={[
            "A completed purchase grants you access to download the product for your own use, subject to the license or usage terms stated in the product listing.",
            "Download links are intended for the buyer who purchased the product. You may not share, publish, resell, or redistribute download links or product files unless the listing explicitly permits it.",
            "Unless a listing says otherwise, you may not claim authorship of a seller's product, resell it as a template or source file, or make it available for free download.",
            "PixelMart may limit or revoke download access if we detect account sharing, payment fraud, chargebacks, or abuse of the marketplace.",
          ]}
        />
      </>
    ),
  },
  {
    id: "seller-applications",
    title: "Seller applications and storefronts",
    content: (
      <>
        <LegalList
          items={[
            "Any registered Buyer can apply to sell by submitting shop details through Become a Seller. Applications remain pending until an admin approves or rejects them.",
            "While an application is pending, and after it is approved, you cannot submit a duplicate application for the same account.",
            "Approval promotes your account to the Seller role and unlocks the Seller Dashboard. PixelMart may reject an application that is incomplete, misleading, or inconsistent with these Terms.",
            "Approved sellers must keep their shop information accurate and must not misrepresent their identity, products, or experience.",
          ]}
        />
      </>
    ),
  },
  {
    id: "product-listings",
    title: "Product listings and approval",
    content: (
      <>
        <LegalList
          items={[
            "Sellers may list digital products in the supported categories: UI Kits, Templates, Graphics, E-books, and Source Code.",
            "Each listing must include accurate titles, descriptions, category, price, thumbnail, and a valid download URL. You must own or have the rights to distribute everything you upload.",
            "Every new product starts in pending status. Only admin-approved products appear publicly, and admins may feature or unfeature approved listings.",
            "Editing an approved product returns it to pending status until an admin approves the changes again.",
            "Products containing malware, stolen content, illegal material, misleading claims, or intellectual-property infringements are not allowed and may be removed.",
          ]}
        />
      </>
    ),
  },
  {
    id: "commission-and-earnings",
    title: "Commission and seller earnings",
    content: (
      <>
        <p>
          PixelMart charges a flat 10% platform commission on each paid sale.
          Sellers receive the remaining 90% of the sale price as net earnings.
        </p>
        <p>
          Seller Dashboard and Sales pages show paid sales, gross amounts, the
          10% commission, and net earnings calculated by the server from
          completed orders. Earnings shown in the dashboard reflect paid
          PixelMart orders and do not themselves transfer funds. Sellers are
          responsible for any taxes or reporting obligations that apply to their
          sales.
        </p>
      </>
    ),
  },
  {
    id: "reviews",
    title: "Reviews and community content",
    content: (
      <>
        <LegalList
          items={[
            "Only a Buyer with a paid order for a product can leave a review, and each buyer may submit one review per product.",
            "Reviews must reflect your honest experience and must not contain abusive, hateful, fraudulent, or illegal content.",
            "You can edit or delete your own review from Buyer Dashboard → Reviews. Public reviews display your buyer name, rating, and comment; your email address is never shown publicly.",
            "Admins may remove reviews that violate these Terms, and product ratings are recalculated from the reviews that remain.",
          ]}
        />
      </>
    ),
  },
  {
    id: "refunds",
    title: "Refunds, failed payments, and chargebacks",
    content: (
      <>
        <p>
          Digital products are delivered immediately after a successful payment,
          so sales are generally final once download access is granted. If you
          believe you were charged in error, received the wrong product, or
          cannot access a purchase, contact support@pixelmart.dev with your
          order details before opening a chargeback or dispute.
        </p>
        <p>
          Refund requests are reviewed case by case and are not guaranteed. If a
          payment fails or checkout is cancelled, you will not receive a paid
          order or download access and can try again. PixelMart may adjust
          orders, earnings, or access when a payment is refunded, reversed, or
          charged back.
        </p>
      </>
    ),
  },
  {
    id: "ai-finder",
    title: "AI Finder",
    content: (
      <>
        <p>
          AI Finder is an optional shopping assistant powered by Google Gemini.
          When you submit a prompt, PixelMart sends your message to the Gemini
          API to generate a response and can return product recommendations from
          the approved PixelMart catalog.
        </p>
        <LegalList
          items={[
            "AI responses may be incomplete, inaccurate, or outdated, and recommendations are not a guarantee of a product's suitability, price, availability, or quality.",
            "You are responsible for reviewing a product's listing and terms before buying. Purchases remain subject to checkout, payment verification, and these Terms.",
            "Do not enter sensitive personal, payment, or confidential information into AI Finder.",
            "PixelMart may change, limit, or discontinue AI Finder at any time.",
          ]}
        />
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    content: (
      <>
        <p>
          You agree to use PixelMart lawfully and respectfully. You must not:
        </p>
        <LegalList
          items={[
            "Upload or share viruses, malware, or any code intended to harm systems or users.",
            "Infringe intellectual property, privacy, or other rights of others.",
            "Probe, scan, or attempt to bypass authentication, role restrictions, or security controls.",
            "Use bots, scrapers, or automated tools in a way that overloads or disrupts the service.",
            "Submit fake reviews, manipulate ratings or sales, impersonate another person, or misrepresent your products.",
            "Post spam, harassing, hateful, or illegal content.",
            "Share purchased files or download links unless the product license explicitly allows it.",
          ]}
        />
      </>
    ),
  },
  {
    id: "termination",
    title: "Termination and enforcement",
    content: (
      <>
        <p>
          We may remove content, restrict access to features, and suspend or
          delete accounts that break these Terms, create risk, or violate the
          law. Admins can remove users, products, and reviews; when a user is
          removed, their sessions and authentication records may be deleted
          while order and payment history is retained where needed for
          recordkeeping, disputes, and fraud prevention.
        </p>
        <p>
          If your account or seller access is restricted, you can contact
          support by email about the decision. You can stop using PixelMart at
          any time.
        </p>
      </>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers and limitation of liability",
    content: (
      <>
        <p>
          PixelMart and all marketplace content are provided on an &quot;as
          is&quot; and &quot;as available&quot; basis. We do not warrant that
          the service will be uninterrupted, error-free, or free of harmful
          components, or that any seller&apos;s product will meet your
          expectations. Sellers, not PixelMart, are responsible for the digital
          products they offer.
        </p>
        <p>
          To the fullest extent permitted by law, PixelMart is not liable for
          indirect, incidental, special, consequential, or punitive damages, or
          for loss of data, profits, or goodwill arising from your use of the
          marketplace. Nothing in these Terms limits rights that cannot be
          limited by applicable law.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    content: (
      <p>
        We may update these Terms as PixelMart evolves. The &quot;Last
        updated&quot; date at the top of this page shows the latest revision. If
        changes are significant, we may provide a notice on the site or through
        your account. Continued use of PixelMart after a revision takes effect
        means you accept the updated Terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <p>
        Questions about these Terms? Email{" "}
        <a href="mailto:support@pixelmart.dev" className={linkClassName}>
          support@pixelmart.dev
        </a>{" "}
        or reach us through the{" "}
        <Link href="/contact" className={linkClassName}>
          Contact page
        </Link>
        . PixelMart is based in Dhaka, Bangladesh.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms & Conditions"
      description="The rules that apply when you access PixelMart, create an account, purchase a product, or sell your work on the marketplace."
      lastUpdated="December 25, 2026"
      summaryTitle="Terms at a glance"
      summaryPoints={[
        "PixelMart connects independent sellers with buyers and moderates products before they go live.",
        "Sellers keep 90% of each paid sale; PixelMart retains a 10% platform commission.",
        "Only admin-approved products appear publicly, and edits to approved products require re-approval.",
        "Digital products are delivered after payment is verified on the server.",
      ]}
      helpTitle="Questions about these Terms?"
      sections={sections}
    />
  )
}
