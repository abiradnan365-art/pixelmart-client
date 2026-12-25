import type { Metadata } from "next"
import Link from "next/link"

import {
  LegalList,
  LegalPage,
  type LegalSectionContent,
} from "@/components/legal-page"

export const metadata: Metadata = {
  title: "Privacy Policy — PixelMart",
  description:
    "How PixelMart collects, uses, stores, and protects your information when you browse, buy, sell, or use AI Finder.",
}

const supportEmailClassName = "font-semibold text-[#5b3df2] hover:underline"

const sections: readonly LegalSectionContent[] = [
  {
    id: "overview",
    title: "Overview",
    content: (
      <>
        <p>
          PixelMart (&quot;PixelMart&quot;, &quot;we&quot;, &quot;us&quot;, or
          &quot;our&quot;) operates a multi-vendor marketplace for digital
          products. This Privacy Policy explains what personal information we
          collect, how we use it, when we share it, and the choices available to
          you when you use our website, dashboards, AI Finder, and related
          services.
        </p>
        <p>
          By creating an account, making a purchase, applying to sell, or
          otherwise using PixelMart, you acknowledge the practices described in
          this policy.
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    content: (
      <>
        <p>
          We collect information you provide directly to us, information created
          as you use the marketplace, and limited technical information needed
          to keep PixelMart secure and reliable.
        </p>
        <LegalList
          items={[
            "Account details — your name, email address, profile photo URL, account role (Buyer, Seller, or Admin), and authentication data managed through Better Auth. Passwords are stored in hashed form by the authentication layer and are never shown back to you.",
            "Seller application details — your shop name, description, optional portfolio URL, application status, and submission timestamps.",
            "Product and storefront content — titles, descriptions, categories, prices, images, download URLs, tags, approval status, featured status, sales counts, and ratings.",
            "Order and payment details — the products purchased, order amounts and status, buyer and seller emails, Stripe checkout session identifiers, payment status, and the 10% commission / 90% seller earnings calculations. Full card details are handled by the payment provider and are not stored by PixelMart.",
            "Reviews and wishlist activity — star ratings, review comments, product references, and saved wishlist items.",
            "Communications — information you include when you email support or contact us about an order, account, application, or listing.",
            "Technical data — session cookies, authentication tokens, and basic server logs such as IP address, browser type, requested pages, timestamps, and error records used for security, debugging, and performance.",
          ]}
        />
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use your information",
    content: (
      <>
        <p>
          We use personal information only for legitimate marketplace purposes,
          including to:
        </p>
        <LegalList
          items={[
            "Create and secure your account, sign you in, and enforce Buyer, Seller, and Admin role boundaries.",
            "Initiate and verify checkout on the server, create order and payment records, increase product total sales, and accrue seller earnings after a payment is confirmed.",
            "Grant download access to paid buyers and display purchase history and download access in the Buyer Dashboard.",
            "Review seller applications, approve or reject product listings, and display only admin-approved products publicly.",
            "Publish approved reviews, calculate product ratings, and let buyers manage their own reviews and wishlist.",
            "Calculate Seller Dashboard statistics such as sales, gross and net earnings, reviews, and best-selling products, and power Admin Dashboard moderation views.",
            "Provide AI Finder recommendations through our Gemini integration when you choose to use the assistant.",
            "Respond to support requests, investigate abuse or fraud, maintain security, and comply with legal obligations.",
          ]}
        />
      </>
    ),
  },
  {
    id: "cookies-and-authentication",
    title: "Cookies, sessions, and authentication",
    content: (
      <>
        <p>
          PixelMart uses essential cookies and similar browser storage to keep
          you signed in and protect your session. Better Auth manages the
          session cookie, and an authenticated JWT token is issued to the client
          so protected API requests can be verified for the signed-in user and
          role.
        </p>
        <p>
          We do not use third-party advertising cookies. You can clear or block
          cookies in your browser, but doing so may sign you out or prevent
          protected dashboard features from working.
        </p>
      </>
    ),
  },
  {
    id: "how-we-share-information",
    title: "How we share information",
    content: (
      <>
        <p>
          We do not sell your personal information. We share it only as needed
          to operate PixelMart:
        </p>
        <LegalList
          items={[
            "With sellers — when you place an order, the seller can view the order details needed to fulfil and track the sale, such as your name, email address, purchased product, amount, and order date.",
            "Publicly — approved product listings show the seller's display name and product details. Reviews show your display name, star rating, and comment, never your email address. Download URLs are not exposed publicly and are returned only to authorised paid buyers.",
            "With service providers — hosting and database infrastructure, Better Auth for authentication, our payment processor for checkout, imgbb for image uploads, and Google Gemini for AI Finder replies. These providers process information to deliver their services.",
            "With administrators — authorised PixelMart admins can access users, seller applications, products, orders, payments, and reviews to moderate the marketplace and resolve issues.",
            "For legal and safety reasons — when required by law, to respond to valid legal requests, to investigate fraud or security incidents, or to protect the rights and safety of PixelMart, our users, and the public.",
          ]}
        />
      </>
    ),
  },
  {
    id: "data-retention",
    title: "Data retention",
    content: (
      <>
        <p>
          We keep account information, seller applications, product listings,
          orders, payments, reviews, and wishlist data for as long as your
          account is active or as needed to provide the marketplace. If a user
          account is removed by an admin, the related sessions and
          authentication records may be deleted, while order and payment records
          may be kept for accounting, fraud prevention, dispute resolution, and
          legal compliance.
        </p>
        <p>
          Server logs and support emails are kept only for as long as needed for
          security, troubleshooting, and recordkeeping. We may retain aggregated
          or anonymised information that no longer identifies you.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    content: (
      <p>
        We use hashed passwords, secure session handling, JWT verification,
        role-based middleware on protected API routes, server-side payment
        verification, and restricted admin access to help protect your data. No
        internet transmission or storage system is completely secure, so please
        use a strong, unique password for PixelMart and do not share your login
        details or download links.
      </p>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices and rights",
    content: (
      <>
        <p>
          You can review and update your display name and profile picture from
          the Profile page, manage your wishlist, orders, and reviews from the
          Buyer Dashboard, and update seller listing details from the Seller
          Dashboard. Depending on where you live, you may also have rights to
          access, correct, delete, or restrict the processing of your personal
          information.
        </p>
        <p>
          To make a privacy request, email{" "}
          <a
            href="mailto:support@pixelmart.dev"
            className={supportEmailClassName}
          >
            support@pixelmart.dev
          </a>
          . We may need to verify your identity before acting. Some records,
          such as completed orders and payments, may be retained where we have a
          legal or legitimate business reason to keep them.
        </p>
      </>
    ),
  },
  {
    id: "third-party-services",
    title: "Third-party services",
    content: (
      <>
        <p>
          PixelMart relies on third-party providers to run parts of the service,
          including Better Auth, MongoDB hosting, payment processing, imgbb for
          image hosting, and Google Gemini for AI Finder. When you use AI
          Finder, the messages you send are processed by the Gemini API to
          generate recommendations. Please do not submit sensitive personal,
          financial, or confidential information in AI Finder prompts.
        </p>
        <p>
          Links to external websites or services are provided for convenience,
          and their own privacy policies apply to your use of them.
        </p>
      </>
    ),
  },
  {
    id: "childrens-privacy",
    title: "Children's privacy",
    content: (
      <p>
        PixelMart is not directed to children under 13, and we do not knowingly
        collect personal information from children under 13. If you believe a
        child has created an account or provided personal information, contact
        support@pixelmart.dev and we will take appropriate steps to remove it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        We may update this Privacy Policy as PixelMart changes. When we do, we
        will revise the &quot;Last updated&quot; date at the top of this page.
        If a change is material, we may also provide a notice on the site or
        through your account. Your continued use of PixelMart after an update
        means you accept the revised policy.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <p>
        If you have questions or concerns about this Privacy Policy or how your
        information is handled, email{" "}
        <a
          href="mailto:support@pixelmart.dev"
          className={supportEmailClassName}
        >
          support@pixelmart.dev
        </a>{" "}
        or reach us through the{" "}
        <Link href="/contact" className={supportEmailClassName}>
          Contact page
        </Link>
        . PixelMart is based in Dhaka, Bangladesh.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy Policy"
      description="How PixelMart collects, uses, stores, and protects your information when you browse, buy, sell, or use AI Finder."
      lastUpdated="December 25, 2026"
      summaryTitle="Privacy at a glance"
      summaryPoints={[
        "We collect the information needed to run accounts, orders, seller tools, and marketplace moderation.",
        "Full payment card details are handled by our payment provider, not stored by PixelMart.",
        "Public reviews show your display name and review content, never your email address.",
        "You can update your profile or contact us to request help with your data.",
      ]}
      helpTitle="Questions about your data?"
      sections={sections}
    />
  )
}
