"use client";

import { useActionState, useId } from "react";

import { OrderTimeline, STATUS_LABEL } from "@/components/checkout/OrderTimeline";
import { trackOrderAction } from "@/lib/actions/track";
import { formatINR } from "@/lib/format";
import { rupees } from "@/lib/pricing";

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** DESIGN.md §10.5 lookup form: order number + mobile, 40px fields, result card with the timeline. */
export function TrackForm({ defaultOrder }: { defaultOrder: string }) {
  const [state, action, pending] = useActionState(trackOrderAction, null);
  const id = useId();
  const field = "mt-1 h-10 w-full rounded-sm border border-line-strong px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

  return (
    <>
      <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`${id}-o`} className="text-xs font-medium text-ink-700">
            Order number
          </label>
          <input id={`${id}-o`} name="order" defaultValue={defaultOrder} placeholder="TS-261130-K7QXM" autoComplete="off" className={`${field} uppercase placeholder:normal-case`} />
        </div>
        <div>
          <label htmlFor={`${id}-p`} className="text-xs font-medium text-ink-700">
            Mobile number
          </label>
          <input id={`${id}-p`} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" className={field} />
        </div>
        <button type="submit" disabled={pending} className="h-10 rounded-sm bg-brand-600 px-8 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60">
          {pending ? "Checking…" : "Track"}
        </button>
      </form>
      <div aria-live="polite">
        {state && !state.ok && (
          <p role="alert" className="mt-4 text-sm text-ink-900">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <div className="mt-6 rounded-md border border-line p-[15px] sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-base font-medium text-ink-900">{state.order.number}</p>
              <p className="text-sm font-medium text-brand-600">{STATUS_LABEL[state.order.status]}</p>
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Placed {fmt.format(new Date(state.order.placedAt))} · {state.order.itemCount} {state.order.itemCount === 1 ? "item" : "items"} · {formatINR(rupees(state.order.total))} · {state.order.shipTo}
            </p>
            <div className="mt-5">
              <OrderTimeline status={state.order.status} events={state.order.events} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
