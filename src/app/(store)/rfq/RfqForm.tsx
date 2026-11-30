"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useId } from "react";

import { type RfqField, submitRfqAction } from "@/lib/actions/rfq";

/** DESIGN.md §10.6 RFQ form: server action + zod, errors under each field, thank-you panel on success. */
export function RfqForm({ defaultMessage }: { defaultMessage: string }) {
  const [state, action, pending] = useActionState(submitRfqAction, null);
  const id = useId();

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-col items-center py-8 text-center">
        <CircleCheck aria-hidden size={48} className="text-success" />
        <p className="mt-4 text-lg font-medium text-ink-900">Thanks, we&apos;ve got your request</p>
        <p className="mt-1 text-sm text-ink-500">
          Reference <b className="font-medium text-ink-900">{state.reference}</b>. Our team will call you with a quote.
        </p>
        <Link href="/" className="mt-5 text-sm font-medium text-brand-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  const errors = state && !state.ok ? state.fieldErrors : {};
  const values = state && !state.ok ? state.values : {};
  const cls = "mt-1 w-full rounded-sm border border-line-strong px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
  const field = (k: RfqField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`${id}-${k}`} className="text-xs font-medium text-ink-700">
        {label}
      </label>
      <input
        id={`${id}-${k}`}
        name={k}
        defaultValue={values[k] ?? ""}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${id}-${k}-e` : undefined}
        className={`${cls} h-10`}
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
    <form action={action} noValidate className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
      {field("name", "Your name", { autoComplete: "name", maxLength: 80, required: true })}
      {field("company", "Company (optional)", { autoComplete: "organization", maxLength: 120 })}
      {field("phone", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", maxLength: 14, required: true })}
      {field("email", "Email (optional)", { type: "email", autoComplete: "email", maxLength: 120 })}
      {field("gstin", "GSTIN (optional)", { maxLength: 15, autoComplete: "off", spellCheck: false })}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className="text-xs font-medium text-ink-700">
          What do you need?
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          maxLength={2000}
          required
          defaultValue={values.message ?? defaultMessage}
          placeholder="Products or SKUs, quantities, delivery city and timeline"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${id}-message-e` : undefined}
          className={`${cls} py-2.5`}
        />
        {errors.message && (
          <p id={`${id}-message-e`} className="mt-1 text-xs text-ink-900">
            {errors.message}
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="h-[50px] w-full rounded-sm bg-brand-600 px-8 text-[15px] font-bold text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60 sm:w-auto">
          {pending ? "Sending…" : "Request quote"}
        </button>
      </div>
    </form>
  );
}
