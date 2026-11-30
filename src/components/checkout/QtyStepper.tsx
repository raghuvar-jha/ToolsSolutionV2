"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

/**
 * 30-cart.png qty control: 30×30 brand-50 buttons with a 60×30 input between. At the minimum the left
 * button is a bin that removes the line (Moglix behaviour).
 */
export function QtyStepper({ qty, min, max, name, onChange, onRemove }: { qty: number; min: number; max: number; name: string; onChange: (n: number) => void; onRemove: () => void }) {
  const [draft, setDraft] = useState(String(qty));
  const [seen, setSeen] = useState(qty);
  if (qty !== seen) {
    setSeen(qty);
    setDraft(String(qty));
  }
  const commit = () => {
    const n = Number(draft);
    if (!Number.isFinite(n) || n < 1) return setDraft(String(qty));
    onChange(Math.min(Math.max(Math.round(n), min), Math.max(min, max)));
  };
  const btn = "flex size-[30px] items-center justify-center rounded-sm border border-brand-200 bg-brand-50 text-ink-900 hover:bg-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-40";
  return (
    <div className="flex items-center gap-1.5">
      {qty <= min ? (
        <button type="button" onClick={onRemove} aria-label={`Remove ${name} from cart`} className={btn}>
          <Trash2 aria-hidden size={14} />
        </button>
      ) : (
        <button type="button" onClick={() => onChange(qty - 1)} aria-label={`Decrease quantity of ${name}`} className={btn}>
          <Minus aria-hidden size={14} />
        </button>
      )}
      <input
        inputMode="numeric"
        value={draft}
        aria-label={`Quantity of ${name}`}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className="h-[30px] w-[60px] rounded-md border border-ink-900 text-center text-sm font-medium text-ink-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      />
      <button type="button" onClick={() => onChange(qty + 1)} disabled={qty >= max} aria-label={`Increase quantity of ${name}`} className={btn}>
        <Plus aria-hidden size={14} />
      </button>
    </div>
  );
}
