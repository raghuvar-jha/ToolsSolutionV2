import { MessageCircle } from "lucide-react";

import { site, whatsappHref } from "@/lib/site";

/** DESIGN.md §5.19: floating WhatsApp button. Renders only when NEXT_PUBLIC_WHATSAPP_NUMBER is set. */
export function WhatsAppFab() {
  if (!site.whatsappNumber) return null;
  return (
    <a
      data-section="whatsapp-fab"
      href={whatsappHref(site.whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-6 bottom-6 z-50 flex size-14 items-center justify-center rounded-full bg-success text-white shadow-card-hover transition-transform duration-150 ease-out hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 motion-reduce:transition-none"
    >
      <MessageCircle aria-hidden size={28} strokeWidth={2} />
    </a>
  );
}
