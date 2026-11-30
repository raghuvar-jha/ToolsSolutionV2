import type { OrderStatus } from "@prisma/client";
import { Check, X } from "lucide-react";

const FLOW: { status: OrderStatus; label: string }[] = [
  { status: "PLACED", label: "Order placed" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PACKED", label: "Packed" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { status: "DELIVERED", label: "Delivered" },
];

export const STATUS_LABEL: Record<OrderStatus, string> = { ...Object.fromEntries(FLOW.map((f) => [f.status, f.label])), CANCELLED: "Cancelled" } as Record<OrderStatus, string>;

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/**
 * DESIGN.md §10.5 status timeline: six steps; reached ones get a success circle with a tick and the
 * event time (IST), the rest stay grey. Vertical below sm, horizontal above.
 */
export function OrderTimeline({ status, events }: { status: OrderStatus; events: { status: OrderStatus; createdAt: Date | string; note?: string | null }[] }) {
  if (status === "CANCELLED") {
    return (
      <p className="flex items-center gap-2 rounded-md bg-surface-muted px-4 py-3 text-sm font-medium text-ink-900">
        <X aria-hidden size={18} /> This order was cancelled
      </p>
    );
  }
  const reached = FLOW.findIndex((f) => f.status === status);
  const at = new Map(events.map((e) => [e.status, new Date(e.createdAt)]));
  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0">
      {FLOW.map((f, i) => {
        const done = i <= reached;
        const when = at.get(f.status);
        return (
          <li key={f.status} aria-current={i === reached ? "step" : undefined} className="relative flex gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center">
            {i > 0 && <span aria-hidden className={`absolute top-3 right-1/2 hidden h-0.5 w-full sm:block ${done ? "bg-success" : "bg-line"}`} />}
            <span className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-success text-white" : "border-2 border-line bg-white"}`}>
              {done && <Check aria-hidden size={14} />}
            </span>
            <span className="text-sm leading-5">
              <span className={done ? "font-medium text-ink-900" : "text-ink-500"}>{f.label}</span>
              {when && <span className="block text-xs text-ink-500">{fmt.format(when)}</span>}
              <span className="sr-only">{done ? " (done)" : " (pending)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
