import Link from "next/link"

type FooterLink = {
  label: string
  href: string
}

type SocialLink = {
  label: string
  href: string
  path: string
  iconClassName: string
}

const quickLinks: readonly FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-seller" },
  { label: "My Profile", href: "/profile" },
]

const legalLinks: readonly FooterLink[] = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms & Conditions", href: "#terms" },
  { label: "Commercial Licensing", href: "#licensing" },
  { label: "Refund Policy", href: "#refund" },
]

const socialLinks: readonly SocialLink[] = [
  {
    label: "PixelMart on X",
    href: "https://x.com",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
    iconClassName: "size-3.5",
  },
  {
    label: "PixelMart on GitHub",
    href: "https://github.com",
    path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
    iconClassName: "size-3.5",
  },
  {
    label: "PixelMart on LinkedIn",
    href: "https://www.linkedin.com",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    iconClassName: "size-4",
  },
]

const linkClassName =
  "rounded-sm text-slate-400 transition-colors duration-200 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#5b3df2]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#020617]"

function FooterBrand() {
  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-[#5b3df2]/40 focus-visible:ring-offset-4 focus-visible:ring-offset-[#020617]"
    >
      <span className="grid size-8 place-items-center rounded-md bg-[linear-gradient(135deg,#6462f0_0%,#7a3eed_100%)] text-white">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 4.25 7.35v9.3L12 21l7.75-4.35v-9.3L12 3Z" />
          <path d="m4.5 7.5 7.5 4.2 7.5-4.2" />
          <path d="M12 11.7V21" />
        </svg>
      </span>
      <span className="text-[18px] leading-none font-bold text-white">
        PixelMart
      </span>
    </Link>
  )
}

function FooterNav({
  title,
  links,
}: {
  title: string
  links: readonly FooterLink[]
}) {
  return (
    <div>
      <h2 className="text-base leading-6 font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm leading-5">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className={linkClassName}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto w-full max-w-[1264px] px-5 sm:px-8 lg:px-6">
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 pt-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <FooterBrand />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              The premier multi-vendor digital marketplace for creators. Buy
              and sell website templates, UI kits, source code, illustrations,
              and e-books securely.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid size-9 place-items-center rounded-md border border-slate-800 bg-slate-900 text-slate-400 transition-colors duration-200 outline-none hover:border-slate-700 hover:bg-slate-800 hover:text-white focus-visible:ring-2 focus-visible:ring-[#5b3df2]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020617]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={social.iconClassName}
                    fill="currentColor"
                  >
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <FooterNav title="Quick Links" links={quickLinks} />
          <FooterNav title="Legal & Policies" links={legalLinks} />

          {/* Contact */}
          <div>
            <h2 className="text-base leading-6 font-semibold text-white">
              Contact
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-5">
              <li>
                <a
                  href="mailto:support@pixelmart.dev"
                  className={linkClassName}
                >
                  support@pixelmart.dev
                </a>
              </li>
              <li>Dhaka, Bangladesh</li>
            </ul>
            <div className="mt-[17px]">
              <span className="inline-flex items-center rounded-full border border-[#063735] bg-[#041722] px-2.5 py-1 text-xs leading-4 font-normal text-emerald-400">
                SSLCommerz &amp; Stripe Verified
              </span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-slate-800 pt-6 pb-14">
          <div className="flex flex-col gap-2 text-xs leading-4 text-slate-500 md:flex-row md:items-center md:justify-between md:gap-6">
            <p>© 2026 PixelMart Inc. All rights reserved.</p>
            <p>Built with Next.js App Router, Better Auth, Express &amp; MongoDB</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
