"use client";

import { useId, useState, useTransition } from "react";

import { type AddressInput, saveAddressAction } from "@/lib/actions/checkout";
import { INDIAN_STATES, stateForPincode } from "@/lib/gst-state";
import { cityForPincode } from "@/lib/pincode";
import type { SavedAddress } from "@/lib/queries/account";

type Field = keyof AddressInput;

/**
 * DESIGN.md §10.3 address form: two columns at sm+, 40px fields (1px line-strong, radius-sm), 12/500
 * labels, errors under each field. The pincode fills State (the GST place of supply) and City when it
 * can; both stay editable.
 */
export function AddressForm({ phone, onSaved, onCancel }: { phone: string; onSaved: (a: SavedAddress) => void; onCancel?: () => void }) {
  const [v, setV] = useState<Record<Field, string>>({ fullName: "", phone, pincode: "", line1: "", line2: "", landmark: "", city: "", state: "", makeDefault: "" });
  const [makeDefault, setMakeDefault] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const id = useId();

  const set = (k: Field, value: string) => {
    setV((prev) => {
      const next = { ...prev, [k]: value };
      if (k === "pincode" && /^[1-9]\d{5}$/.test(value)) {
        next.state = stateForPincode(value) ?? prev.state;
        next.city = prev.city || cityForPincode(value) || "";
      }
      return next;
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await saveAddressAction({ ...v, makeDefault });
      if (res.ok) return onSaved(res.address);
      setErrors(res.fieldErrors);
      setFormError(res.error ?? null);
    });
  };

  const field = (k: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <div className={full ? "sm:col-span-2" : ""}>
      <label htmlFor={`${id}-${k}`} className="text-xs font-medium text-ink-700">
        {label}
      </label>
      <input
        id={`${id}-${k}`}
        value={v[k]}
        onChange={(e) => set(k, k === "pincode" || k === "phone" ? e.target.value.replace(/[^\d+ -]/g, "") : e.target.value)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${id}-${k}-e` : undefined}
        className="mt-1 h-10 w-full rounded-sm border border-line-strong px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        {...props}
      />
      {errors[k] && (
        <p id={`${id}-${k}-e`} className="mt-1 text-xs text-ink-900">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
      {field("fullName", "Full name", { autoComplete: "name", maxLength: 60 })}
      {field("phone", "Mobile number", { autoComplete: "tel-national", inputMode: "tel", maxLength: 14 })}
      {field("pincode", "Pincode", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 })}
      {field("city", "City / District", { autoComplete: "address-level2", maxLength: 60 })}
      {field("line1", "Flat, plot, building, street", { autoComplete: "address-line1", maxLength: 120 }, true)}
      {field("line2", "Area, sector, industrial estate (optional)", { autoComplete: "address-line2", maxLength: 120 }, true)}
      {field("landmark", "Landmark (optional)", { maxLength: 80 })}
      <div>
        <label htmlFor={`${id}-state`} className="text-xs font-medium text-ink-700">
          State
        </label>
        <select
          id={`${id}-state`}
          value={v.state}
          onChange={(e) => set("state", e.target.value)}
          autoComplete="address-level1"
          aria-invalid={Boolean(errors.state)}
          aria-describedby={`${id}-state-h`}
          className="mt-1 h-10 w-full rounded-sm border border-line-strong bg-white px-2.5 text-sm text-ink-900 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <p id={`${id}-state-h`} className="mt-1 text-xs text-ink-500">
          {errors.state ? <span className="text-ink-900">{errors.state}</span> : "Sets the GST: CGST + SGST in Uttar Pradesh, IGST elsewhere"}
        </p>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-700 sm:col-span-2">
        <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="size-4 accent-brand-600" />
        Make this my default address
      </label>
      {formError && (
        <p role="alert" className="text-sm text-ink-900 sm:col-span-2">
          {formError}
        </p>
      )}
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="h-10 rounded-sm bg-brand-600 px-6 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60">
          {pending ? "Saving…" : "Save and deliver here"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-10 rounded-sm px-4 text-sm font-medium text-ink-700 uppercase hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
