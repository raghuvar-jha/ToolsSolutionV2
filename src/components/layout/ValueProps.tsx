import { BadgeIndianRupee, CreditCard, Headset, type LucideIcon, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";

import { site, whatsappHref } from "@/lib/site";

type Prop = { icon: LucideIcon; title: string; body: React.ReactNode };

const B = ({ children }: { children: React.ReactNode }) => <b className="font-medium text-ink-700">{children}</b>;

const PROPS: Prop[] = [
  {
    icon: BadgeIndianRupee,
    title: "Great Value",
    body: (
      <>
        Genuine <B>top brands</B> at <B>dealer prices</B>, with a GST invoice on every order.
      </>
    ),
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    body: (
      <>
        Dispatched from Noida to <B>pincodes across India</B>, with 24-hour delivery in 15 cities.
      </>
    ),
  },
  {
    icon: CreditCard,
    title: "Secure Payment",
    body: (
      <>
        Pay by <B>UPI, cards, net banking or NEFT/RTGS</B> through encrypted checkout.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Buyer Protection",
    body: (
      <>
        <B>Authorised-dealer</B> products backed by the manufacturer&apos;s warranty.
      </>
    ),
  },
];

function HelpDeskLink() {
  const cls = "inline-flex items-center gap-1.5 text-xs leading-[16.5px] text-ink-500 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
  if (site.whatsappNumber) {
    return (
      <a href={whatsappHref(site.whatsappNumber)} target="_blank" rel="noopener noreferrer" className={cls}>
        <MessageCircle aria-hidden size={14} className="fill-success text-success" />
        WhatsApp Chat
      </a>
    );
  }
  if (site.supportEmail) {
    return (
      <a href={`mailto:${site.supportEmail}`} className={cls}>
        {site.supportEmail}
      </a>
    );
  }
  return (
    <Link href="/contact" className={cls}>
      Contact Us
    </Link>
  );
}

/** DESIGN.md §5.17: five value propositions above the footer, with the 12px grey divider bar on top. */
export function ValueProps() {
  return (
    <section data-section="value-props" aria-label="Why buy from Tools Solutions" className="bg-white">
      <div aria-hidden className="h-[15px] bg-surface-muted" />
      <ul className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-y-8 px-4 pt-[39px] pb-[42px] lg:grid-cols-5 lg:gap-y-0">
        {[...PROPS, null].map((p, i) => {
          const Icon = p?.icon ?? Headset;
          return (
            <li key={p?.title ?? "help-desk"} className="relative px-3.5">
              {i > 0 && <span aria-hidden className="absolute top-[18px] bottom-px left-0 hidden w-px bg-surface-muted lg:block" />}
              <Icon aria-hidden size={30} strokeWidth={1.75} className="fill-brand-100 text-brand-600" />
              <h3 className="mt-[19px] text-sm leading-5 font-bold text-ink-700">{p?.title ?? "365 Days Help Desk"}</h3>
              <p className="mt-0.5 text-xs leading-[16.5px] text-ink-500">{p ? p.body : <HelpDeskLink />}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
