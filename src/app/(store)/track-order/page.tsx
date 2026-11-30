import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { auth } from "@/auth";
import { OrderTimeline, STATUS_LABEL } from "@/components/checkout/OrderTimeline";
import { formatINR } from "@/lib/format";
import { normalizeOrderNumber } from "@/lib/order-number";
import { rupees } from "@/lib/pricing";
import { getOrderForUser, getRecentOrders } from "@/lib/queries/account";

import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track Order – Tools Solutions", description: "Track your Tools Solutions order with your order number and mobile number." };

const card = "rounded-md bg-white p-[15px] sm:p-5";
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/**
 * /track-order (SPEC §2, DESIGN.md §10.5). Anyone can look up an order with its number + mobile.
 * Signed in, "Your Orders" lists recent orders and `?order=` shows that order's timeline directly.
 */
export default function TrackOrderPage(props: PageProps<"/track-order">) {
  return (
    <main data-section="track-order" className="bg-surface-muted pb-10">
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-4 px-4 py-6">
        <section aria-labelledby="track-h" className={card}>
          <h1 id="track-h" className="text-lg leading-6 font-medium text-ink-900">
            Track your order
          </h1>
          <p className="mt-1 mb-5 text-sm text-ink-500">Enter the order number from your confirmation and the mobile number on the order.</p>
          <Suspense fallback={<TrackForm defaultOrder="" />}>
            <PrefilledForm searchParams={props.searchParams} />
          </Suspense>
        </section>
        <Suspense fallback={null}>
          <YourOrders searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

const orderParam = async (sp: PageProps<"/track-order">["searchParams"]) => {
  const raw = (await sp).order;
  return normalizeOrderNumber(Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? "")).slice(0, 20);
};

async function PrefilledForm({ searchParams }: Pick<PageProps<"/track-order">, "searchParams">) {
  return <TrackForm defaultOrder={await orderParam(searchParams)} />;
}

async function YourOrders({ searchParams }: Pick<PageProps<"/track-order">, "searchParams">) {
  const session = await auth();
  if (!session?.user) {
    return (
      <p className="text-center text-sm text-ink-500">
        <Link href="/login?callbackUrl=%2Ftrack-order" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>{" "}
        to see all your orders.
      </p>
    );
  }
  const [orders, number] = await Promise.all([getRecentOrders(session.user.id), orderParam(searchParams)]);
  const open = number ? await getOrderForUser(number, session.user.id) : null;

  return (
    <>
      {open && (
        <section aria-labelledby="open-h" className={card}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="open-h" className="text-base font-medium text-ink-900">
              {open.number}
            </h2>
            <Link href={`/checkout/success/${open.number}`} className="text-sm font-medium text-brand-600 hover:underline">
              Order details
            </Link>
          </div>
          <div className="mt-5">
            <OrderTimeline status={open.status} events={open.events} />
          </div>
        </section>
      )}
      <section aria-labelledby="orders-h" className={card}>
        <h2 id="orders-h" className="text-base leading-6 font-medium text-ink-900">
          Your Orders
        </h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500">You haven&apos;t placed any orders yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {orders.map((o) => (
              <li key={o.number}>
                <Link href={`/track-order?order=${o.number}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                  <span>
                    <span className="font-medium text-ink-900">{o.number}</span>
                    <span className="block text-xs text-ink-500">
                      {date.format(o.createdAt)} · {o.itemCount} {o.itemCount === 1 ? "item" : "items"} · {formatINR(rupees(o.total))}
                    </span>
                  </span>
                  <span className="rounded-xs bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">{STATUS_LABEL[o.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
