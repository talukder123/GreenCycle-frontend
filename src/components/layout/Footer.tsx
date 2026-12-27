import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  XIcon,
} from "@/components/ui/icons";

const CONTACT = {
  email: "info@greencycle.com",
  phone: "+880 17 99 009900",
  location: "Gazipur, Dhaka, Bangladesh",
};

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
  { label: "Contact Us", href: "/about#contact" },
] as const;

const WASTE_CATEGORY_LINKS = [
  { label: "Plastic", href: "/waste-categories#plastic" },
  { label: "Paper", href: "/waste-categories#paper" },
  { label: "Glass", href: "/waste-categories#glass" },
  { label: "Metal", href: "/waste-categories#metal" },
  { label: "Organic Waste", href: "/waste-categories#organic-waste" },
  { label: "Electronic Waste", href: "/waste-categories#electronic-waste" },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
] as const;

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com",
    icon: FacebookIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: InstagramIcon,
  },
  { label: "X", href: "https://x.com", icon: XIcon },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: LinkedInIcon,
  },
] as const;

const linkFocusClasses =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-midnight";

const linkHoverClasses =
  "font-sans text-[15px] text-white/80 transition-colors duration-200 hover:text-mint";

type FooterLinkColumnProps = {
  title: string;
  links: readonly { label: string; href: string }[];
};

function FooterLinkColumn({ title, links }: FooterLinkColumnProps) {
  return (
    <div>
      <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-mint">
        {title}
      </h2>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className={`${linkHoverClasses} ${linkFocusClasses}`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 620"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="footer-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#052E16" />
          <stop offset="60%" stopColor="#14532D" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
        <radialGradient id="footer-light" cx="82%" cy="8%" r="55%">
          <stop offset="0%" stopColor="#BBF7D0" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#BBF7D0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="620" fill="url(#footer-sky)" />
      <rect width="1440" height="620" fill="url(#footer-light)" />
      <g fill="#BBF7D0" opacity="0.08">
        <ellipse cx="320" cy="150" rx="300" ry="42" />
        <ellipse cx="980" cy="100" rx="360" ry="46" />
        <ellipse cx="1240" cy="230" rx="260" ry="36" />
      </g>
      <path
        d="M0 360 130 300 240 340 370 265 500 342 620 295 750 350 880 275 1010 338 1140 290 1270 345 1440 285V620H0Z"
        fill="#166534"
        opacity="0.4"
      />
      <path
        d="M0 430 150 372 275 418 410 345 555 420 700 368 840 428 985 362 1120 425 1265 378 1440 430V620H0Z"
        fill="#14532D"
        opacity="0.75"
      />
      <path
        d="M0 520C130 470 250 500 380 468 510 436 640 492 770 474 900 454 1030 496 1160 468 1290 442 1360 470 1440 456V620H0Z"
        fill="#052E16"
      />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-forest/40 bg-midnight text-white">
      <FooterBackdrop />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-midnight/80 via-midnight/50 to-midnight/85"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr] lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-1">
            <BrandLogo variant="on-dark" />
            <p className="mt-5 max-w-sm font-sans text-sm leading-7 text-white/75">
              GreenCycle makes waste management smarter and more sustainable
              through convenient waste collection and responsible recycling
              services.
            </p>

            <ul aria-label="Social media" className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;

                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GreenCycle on ${social.label}`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 text-mint transition-colors duration-200 hover:border-mint hover:bg-mint hover:text-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-midnight`}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <FooterLinkColumn title="Quick Navigation" links={QUICK_LINKS} />
          <FooterLinkColumn
            title="Waste Categories"
            links={WASTE_CATEGORY_LINKS}
          />

          <div>
            <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-mint">
              Contact Information
            </h2>
            <ul className="mt-5 space-y-4">
              <li className="flex items-start gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                <a
                  href={`mailto:${CONTACT.email}`}
                  className={`break-all ${linkHoverClasses} ${linkFocusClasses}`}
                >
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                <span className="font-sans text-[15px] text-white/80">
                  {CONTACT.phone}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                <span className="font-sans text-[15px] text-white/80">
                  {CONTACT.location}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans text-sm text-white/70">
            © 2026 GreenCycle. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className={`${linkHoverClasses} ${linkFocusClasses}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
