import { Mail } from "lucide-react";
import Link from "next/link";

import { site, whatsappHref } from "@/lib/site";

type FooterLink = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Tools Solutions",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
      { label: "Blog", href: "/blog" },
      { label: "Sitemap", href: "/sitemap.xml" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Track My Order", href: "/track-order" },
      { label: "Buying Guide", href: "/buying-guide" },
      { label: "Payments", href: "/payments" },
      { label: "Shipping", href: "/shipping" },
    ],
  },
  {
    title: "FAQs",
    links: [
      { label: "Order Tracking", href: "/faq#order-tracking" },
      { label: "Cancellation and Return", href: "/faq#cancellation-and-return" },
      { label: "Refund", href: "/faq#refund" },
      { label: "Warranty", href: "/faq#warranty" },
    ],
  },
  {
    title: "TS Own",
    links: [
      { label: "Popular Searches", href: "/#popular-searches" },
      { label: "Best Deals", href: "/deals" },
      site.whatsappNumber
        ? { label: "Online Assist", href: whatsappHref(site.whatsappNumber), external: true }
        : { label: "Online Assist", href: "/contact" },
      { label: "Brand Store", href: "/brands" },
    ],
  },
  {
    title: "Miscellaneous",
    links: [
      { label: "Bulk Enquiry", href: "/rfq" },
      { label: "TS Business", href: "/business" },
      { label: "Supplier Central", href: "/suppliers" },
      { label: "Become a Partner", href: "/partners" },
    ],
  },
];

/** DESIGN.md §5.18 fallback list; shown where the reference has app badges (no TS app yet). */
const PAYMENT_METHODS = ["UPI", "RuPay", "Visa", "Mastercard", "GPay", "PhonePe"];

const LEGAL: FooterLink[] = [
  { label: "Terms of Use", href: "/terms" },
  { label: "Copyright", href: "/copyright" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Compliance", href: "/compliance" },
];

const linkCls = "hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

function FooterAnchor({ link, className = "" }: { link: FooterLink; className?: string }) {
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${linkCls} ${className}`}>
      {link.label}
    </a>
  ) : (
    <Link href={link.href} className={`${linkCls} ${className}`}>
      {link.label}
    </Link>
  );
}

/** DESIGN.md §5.18: link columns, contact row and legal bar. */
export function Footer() {
  return (
    <footer data-section="footer" className="border-t border-line bg-white text-ink-700">
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-y-8 pt-[37px] md:grid-cols-3 lg:grid-cols-5 lg:gap-y-0">
          {COLUMNS.map((col) => (
            <div key={col.title} className="px-3.5">
              <h2 className="text-sm leading-5 font-bold">{col.title}</h2>
              <ul className="mt-3 text-xs leading-[26px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FooterAnchor link={l} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative mt-[42px] flex flex-col items-start gap-6 px-3.5 pb-[44px] md:flex-row md:items-center md:justify-between">
          <div>
            <p className="sr-only">We accept</p>
            <ul aria-label="Payment methods" className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <li key={m} className="flex h-[32px] items-center rounded-sm border border-line px-3 text-xs font-medium text-ink-700">
                  {m}
                </li>
              ))}
            </ul>
          </div>
          {site.supportEmail && (
            <div className="text-center md:absolute md:left-1/2 md:-translate-x-1/2">
              <a href={`mailto:${site.supportEmail}`} className={`inline-flex items-center gap-2 text-base text-brand-600 ${linkCls}`}>
                <Mail aria-hidden size={20} />
                {site.supportEmail}
              </a>
              <p className="mt-1 text-xs text-ink-500">In case of any concern, mail us</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-surface-muted">
        <div className="mx-auto flex min-h-[53px] w-full max-w-[1440px] flex-col items-center justify-center gap-1 px-[30px] py-3 text-xs md:flex-row md:justify-between md:py-0">
          <ul className="flex flex-wrap justify-center">
            {LEGAL.map((l, i) => (
              <li key={l.label}>
                {i > 0 && <span aria-hidden className="px-1">|</span>}
                <FooterAnchor link={l} />
              </li>
            ))}
          </ul>
          <p>
            © {site.copyrightYear} {site.name}, {site.city}. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
