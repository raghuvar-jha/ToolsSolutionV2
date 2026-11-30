"use client";

import { ChevronRight, MapPin, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useLocationStore } from "@/lib/stores/location";

/**
 * DESIGN.md §5.2 item 2: delivery location block. Opens a pincode popover; the pincode is
 * persisted in the zustand location store.
 * `compact` is the single-line variant shown under the search bar on mobile.
 */
export function LocationPicker({ compact = false }: { compact?: boolean }) {
  const pincode = useLocationStore((s) => s.pincode);
  const city = useLocationStore((s) => s.city);
  const setPincode = useLocationStore((s) => s.setPincode);
  const clear = useLocationStore((s) => s.clear);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelId = useId();
  const errorId = useId();

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // zod loads with the popover, not the page (home JS budget, SPEC §7).
  const loadSchema = () => import("@/lib/pincode-schema").then((m) => m.pincodeSchema);

  const toggle = () => {
    if (!open) void loadSchema();
    setValue(pincode ?? "");
    setError(null);
    setOpen((o) => !o);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = (await loadSchema()).safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid 6-digit pincode");
      return;
    }
    setPincode(parsed.data);
    setOpen(false);
  };

  const line1 = pincode ? `Deliver to ${pincode}` : "Location not set";
  const line2 = pincode ? (city ?? "Change location") : "Select delivery location";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        className={
          compact
            ? "flex w-full items-center gap-1.5 py-2 text-xs text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            : "flex items-start gap-2 rounded-sm text-left text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        }
      >
        <MapPin aria-hidden size={compact ? 16 : 15} className={compact ? "shrink-0 text-brand-600" : "mt-1 shrink-0 text-brand-600"} />
        {compact ? (
          <span className="flex min-w-0 items-center">
            <span className="truncate font-medium">{line1}</span>
            <span className="mx-1 text-ink-400">·</span>
            <span className="truncate">{line2}</span>
            <ChevronRight aria-hidden size={14} className="shrink-0" />
          </span>
        ) : (
          <span className="flex flex-col text-xs leading-[18px]">
            <span className="font-medium">{line1}</span>
            <span className="flex items-center gap-1">
              {line2}
              <ChevronRight aria-hidden size={16} />
            </span>
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose delivery location"
          className="absolute top-full left-0 z-50 mt-3 w-[300px] rounded-md border border-line bg-white p-4 shadow-card-hover"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink-900">Enter delivery pincode</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-sm text-ink-500 hover:text-ink-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X aria-hidden size={18} />
            </button>
          </div>
          <p className="mt-1 text-xs text-ink-500">We use it to show delivery times and 24-hour delivery items.</p>
          <form onSubmit={submit} noValidate className="mt-3 flex gap-2">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError(null);
              }}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              placeholder="e.g. 201301"
              aria-label="Pincode"
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              className="h-10 min-w-0 flex-1 rounded-sm border border-line-strong px-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
            <button
              type="submit"
              className="h-10 rounded-sm bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Apply
            </button>
          </form>
          {error && (
            <p id={errorId} role="alert" className="mt-2 text-xs text-brand-700">
              {error}
            </p>
          )}
          {pincode && (
            <button
              type="button"
              onClick={() => {
                clear();
                setOpen(false);
              }}
              className="mt-3 text-xs font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              Clear saved location
            </button>
          )}
        </div>
      )}
    </div>
  );
}
