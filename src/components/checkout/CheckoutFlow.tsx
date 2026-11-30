"use client";

import { Banknote, Check, CreditCard, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { placeOrderAction } from "@/lib/actions/checkout";
import { formatINR } from "@/lib/format";
import { supplyTypeFor } from "@/lib/gst-state";
import { rupees } from "@/lib/pricing";
import type { SavedAddress } from "@/lib/queries/account";
import { useCartStore } from "@/lib/stores/cart";

import { AddressForm } from "./AddressForm";
import { InvoiceFields, invoiceError } from "./InvoiceFields";
import { PaymentSummary } from "./PaymentSummary";
import { useCartLines } from "./use-cart-lines";

type Props = {
  addresses: SavedAddress[];
  phone: string;
  profile: { gstin: string | null; companyName: string | null };
  testPayments: boolean;
};

const card = "rounded-md border border-line bg-white p-[15px] sm:p-5";
const primary =
  "h-[50px] rounded-sm bg-brand-600 px-8 text-[15px] font-bold text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60";

/**
 * DESIGN.md §10.3: steps Address → Payment → (success page). The summary on the right uses the
 * chosen address's state for the GST split; the server re-prices everything when the order is placed.
 */
export function CheckoutFlow({ addresses: initial, phone, profile, testPayments }: Props) {
  const [addresses, setAddresses] = useState(initial);
  const [selected, setSelected] = useState<string | null>(initial.find((a) => a.isDefault)?.id ?? initial[0]?.id ?? null);
  const [adding, setAdding] = useState(initial.length === 0);
  const [step, setStep] = useState<"address" | "payment">("address");
  const [method, setMethod] = useState<"COD" | "ONLINE_TEST">("COD");
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [placing, start] = useTransition();
  const [placed, setPlaced] = useState(false);
  const router = useRouter();

  const address = addresses.find((a) => a.id === selected) ?? null;
  const { loading, lines, totals, blocked } = useCartLines(supplyTypeFor(address?.state ?? null));
  const invoice = useCartStore((s) => s.invoice);
  const clear = useCartStore((s) => s.clear);

  // Prefill the invoice block from the last order's GSTIN (zustand update, not React state).
  useEffect(() => {
    const { invoice: inv, setInvoice } = useCartStore.getState();
    if (!inv.gstin && profile.gstin) setInvoice({ gstin: profile.gstin, companyName: profile.companyName ?? "" });
  }, [profile.gstin, profile.companyName]);

  if (!loading && lines.length === 0 && !placed) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-20 text-center">
        <h1 className="text-lg font-medium text-ink-900">Your cart is empty</h1>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  const place = () => {
    setTried(true);
    setError(null);
    if (!address) return setError("Choose a delivery address");
    if (invoiceError(invoice)) return setError("Fix the GST invoice details");
    if (blocked) return setError("Some items need attention. Go back to the cart to fix them.");
    start(async () => {
      const res = await placeOrderAction({
        addressId: address.id,
        paymentMethod: method,
        items: lines.map((l) => ({ productId: l.item.productId, qty: l.item.qty })),
        invoice: invoice.enabled ? { gstin: invoice.gstin, companyName: invoice.companyName } : null,
      });
      if (!res.ok) return setError(res.error);
      setPlaced(true);
      clear();
      router.replace(`/checkout/success/${res.number}`);
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-[15px]">
      <h1 className="sr-only">Checkout</h1>
      <Steps step={step} />
      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {step === "address" ? (
            <section aria-labelledby="addr-t" className={card}>
              <h2 id="addr-t" className="text-base leading-6 font-medium text-ink-900">
                Select Delivery Address
              </h2>
              {addresses.length > 0 && (
                <fieldset className="mt-4 grid gap-3 sm:grid-cols-2">
                  <legend className="sr-only">Saved addresses</legend>
                  {addresses.map((a) => (
                    <label
                      key={a.id}
                      className={`flex cursor-pointer gap-3 rounded-md border p-[15px] ${selected === a.id ? "border-brand-600 bg-brand-50" : "border-line hover:border-brand-200"}`}
                    >
                      <input type="radio" name="address" checked={selected === a.id} onChange={() => setSelected(a.id)} className="mt-1 size-4 shrink-0 accent-brand-600" />
                      <AddressText a={a} />
                    </label>
                  ))}
                </fieldset>
              )}
              {adding ? (
                <div className={addresses.length ? "mt-5 border-t border-line pt-5" : "mt-4"}>
                  {addresses.length > 0 && <h3 className="mb-3 text-sm font-medium text-ink-900">Add a new address</h3>}
                  <AddressForm
                    phone={phone}
                    onCancel={addresses.length ? () => setAdding(false) : undefined}
                    onSaved={(a) => {
                      setAddresses((list) => [a, ...list.map((x) => (a.isDefault ? { ...x, isDefault: false } : x))]);
                      setSelected(a.id);
                      setAdding(false);
                      setStep("payment");
                    }}
                  />
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <button type="button" disabled={!address} onClick={() => setStep("payment")} className={primary}>
                    Deliver here
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdding(true)}
                    className="h-[30px] rounded-sm border border-brand-600 px-[30px] text-sm font-medium text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    + Add delivery address
                  </button>
                </div>
              )}
            </section>
          ) : (
            <>
              {address && (
                <section aria-labelledby="ship-t" className={`${card} flex items-start justify-between gap-4`}>
                  <div className="flex gap-3">
                    <MapPin aria-hidden size={18} className="mt-0.5 shrink-0 text-brand-600" />
                    <div>
                      <h2 id="ship-t" className="text-xs font-medium text-ink-500 uppercase">
                        Delivering to
                      </h2>
                      <AddressText a={address} />
                    </div>
                  </div>
                  <button type="button" onClick={() => setStep("address")} className="text-sm font-medium text-brand-600 uppercase hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    Change
                  </button>
                </section>
              )}

              <InvoiceFields gstPaise={totals.gst} showErrors={tried} />

              <section aria-labelledby="pay-t" className={card}>
                <h2 id="pay-t" className="text-base leading-6 font-medium text-ink-900">
                  Payment Method
                </h2>
                <fieldset className="mt-4 grid gap-3">
                  <legend className="sr-only">Payment method</legend>
                  <PayOption checked={method === "COD"} onChange={() => setMethod("COD")} icon={Banknote} title="Cash on Delivery" text="Pay by cash or UPI when the order arrives." />
                  {testPayments && (
                    <PayOption
                      checked={method === "ONLINE_TEST"}
                      onChange={() => setMethod("ONLINE_TEST")}
                      icon={CreditCard}
                      title="Pay Online (test mode)"
                      text="The payment gateway isn't connected yet. Nothing is charged; the order is marked paid for testing."
                    />
                  )}
                </fieldset>
              </section>

              <section aria-labelledby="items-t" className={card}>
                <h2 id="items-t" className="text-base leading-6 font-medium text-ink-900">
                  Review Items ({lines.length})
                </h2>
                <ul className="mt-3 divide-y divide-line">
                  {lines.map((l) => (
                    <li key={l.item.productId} className="flex justify-between gap-4 py-2.5 text-sm">
                      <span className="min-w-0 text-ink-700">
                        <span className="line-clamp-1">{l.product?.name ?? l.item.name}</span>
                        <span className="text-xs text-ink-500">
                          Qty {l.item.qty} × {formatINR(l.unitPrice)}
                        </span>
                        {l.issue && <span className="block text-xs font-medium text-ink-900">{l.issue}</span>}
                      </span>
                      <span className="shrink-0 font-medium text-ink-900">{formatINR(l.unitPrice * l.item.qty)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>

        <div className="flex w-full flex-col gap-4 lg:sticky lg:top-[75px] lg:w-[408px] lg:shrink-0">
          <PaymentSummary t={totals} title="Order Summary" />
          {step === "payment" && (
            <div className="rounded-md bg-white p-[15px]">
              {error && (
                <p role="alert" className="mb-3 text-sm text-ink-900">
                  {error}
                </p>
              )}
              <button type="button" onClick={place} disabled={placing || loading} className={`${primary} w-full`}>
                {placing ? "Placing order…" : `Place order · ${formatINR(rupees(totals.total))}`}
              </button>
              <p className="mt-2 text-center text-xs text-ink-500">A GST invoice ships with every order.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddressText({ a }: { a: SavedAddress }) {
  return (
    <span className="block text-[13px] leading-5 text-ink-700">
      <span className="flex items-center gap-2 text-sm font-medium text-ink-900">
        {a.fullName}
        {a.isDefault && <span className="rounded-xs bg-surface-muted px-1.5 text-[10px] font-medium text-ink-600 uppercase">Default</span>}
      </span>
      {a.line1}
      {a.line2 && `, ${a.line2}`}
      {a.landmark && `, near ${a.landmark}`}
      <br />
      {a.city}, {a.state} – {a.pincode}
      <br />
      Mobile: {a.phone}
    </span>
  );
}

function PayOption({ checked, onChange, icon: Icon, title, text }: { checked: boolean; onChange: () => void; icon: typeof Banknote; title: string; text: string }) {
  return (
    <label className={`flex cursor-pointer gap-3 rounded-md border p-[15px] ${checked ? "border-brand-600 bg-brand-50" : "border-line hover:border-brand-200"}`}>
      <input type="radio" name="payment" checked={checked} onChange={onChange} className="mt-1 size-4 shrink-0 accent-brand-600" />
      <Icon aria-hidden size={20} className="mt-0.5 shrink-0 text-brand-600" />
      <span>
        <span className="block text-sm font-medium text-ink-900">{title}</span>
        <span className="block text-xs leading-4 text-ink-500">{text}</span>
      </span>
    </label>
  );
}

/** 1 Address › 2 Payment › 3 Confirmation: 24px circles, current brand-600, done success with a tick. */
function Steps({ step }: { step: "address" | "payment" }) {
  const steps = ["Address", "Payment", "Confirmation"];
  const current = step === "address" ? 0 : 1;
  return (
    <ol className="flex items-center gap-2 rounded-md bg-white px-[15px] py-3 text-sm sm:gap-4">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} className="flex items-center gap-2 sm:gap-4">
          {i > 0 && <span aria-hidden className="h-px w-6 bg-line-strong sm:w-12" />}
          <span className={`flex size-6 items-center justify-center rounded-full text-xs font-medium ${i < current ? "bg-success text-white" : i === current ? "bg-brand-600 text-white" : "bg-surface-muted text-ink-500"}`}>
            {i < current ? <Check aria-hidden size={14} /> : i + 1}
          </span>
          <span className={i === current ? "font-medium text-ink-900" : "text-ink-500"}>{s}</span>
        </li>
      ))}
    </ol>
  );
}
