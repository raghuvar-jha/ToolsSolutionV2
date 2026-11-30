"use client";

import { MapPin } from "lucide-react";
import { useId, useState } from "react";

import { stateForPincode } from "@/lib/gst-state";
import { useLocationStore } from "@/lib/stores/location";

/**
 * Cart "Delivery" card (30-cart.png "Delivery Address" row, 60 tall): the cart works from the delivery
 * pincode (the address itself is picked at checkout). Its state sets the GST estimate.
 */
export function DeliveryPincode() {
  const pincode = useLocationStore((s) => s.pincode);
  const city = useLocationStore((s) => s.city);
  const setPincode = useLocationStore((s) => s.setPincode);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const state = pincode ? stateForPincode(pincode) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { pincodeSchema } = await import("@/lib/pincode-schema");
    const r = pincodeSchema.safeParse(value);
    if (!r.success) return setError(r.error.issues[0]?.message ?? "Enter a valid 6-digit pincode");
    setPincode(r.data);
    setEditing(false);
    setError(null);
  };

  return (
    <section aria-labelledby={`${id}-t`} className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-white px-[15px] py-2.5">
      <div>
        <h2 id={`${id}-t`} className="text-base leading-6 font-medium text-ink-900">
          Delivery
        </h2>
        <p className="flex items-center gap-1.5 text-xs leading-4 text-ink-500">
          <MapPin aria-hidden size={14} className="text-brand-600" />
          {pincode ? (
            <span>
              Deliver to <b className="font-medium text-ink-700">{pincode}</b>
              {city && ` · ${city}`}
              {state ? ` · ${state}` : ""}
            </span>
          ) : (
            "Add your pincode to see the GST split for your state"
          )}
        </p>
      </div>
      {editing ? (
        <form onSubmit={submit} noValidate className="flex flex-wrap items-start gap-2">
          <div>
            <label htmlFor={id} className="sr-only">
              Delivery pincode
            </label>
            <input
              id={id}
              autoFocus
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-e` : undefined}
              placeholder="Pincode"
              className="h-[30px] w-[110px] rounded-sm border border-line-strong px-2 text-sm focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
            {error && (
              <p id={`${id}-e`} className="mt-1 text-xs text-ink-900">
                {error}
              </p>
            )}
          </div>
          <button type="submit" className="h-[30px] rounded-sm bg-brand-600 px-3 text-xs font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            Apply
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setValue(pincode ?? "");
            setEditing(true);
          }}
          className="h-[30px] rounded-sm border border-brand-600 px-[30px] text-sm font-medium text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {pincode ? "Change" : "+ Add pincode"}
        </button>
      )}
    </section>
  );
}
