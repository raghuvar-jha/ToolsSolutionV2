"use client";

import { ChevronLeft } from "lucide-react";
import { signIn } from "next-auth/react";
import { useEffect, useId, useState, useTransition } from "react";

import { requestOtpAction } from "@/lib/actions/auth";

const input =
  "h-10 w-full rounded-sm border border-line-strong px-3 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
const primary =
  "mt-[30px] h-10 w-full rounded-sm bg-brand-600 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60";

/**
 * DESIGN.md §10.1 (34-login.png, right card): "Login or Sign Up", +91 mobile field, CONTINUE; then a
 * 6-digit OTP with a 30s resend timer. Signs in through Auth.js and returns to `callbackUrl`.
 */
export function LoginForm({ callbackUrl, reason }: { callbackUrl: string; reason: string }) {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const [pending, start] = useTransition();
  const id = useId();

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = () =>
    start(async () => {
      setError(null);
      const res = await requestOtpAction(phone);
      if (!res.ok) return setError(res.error);
      setPhone(res.phone);
      setStep("code");
      setCode("");
      setWait(res.resendInSeconds);
    });

  const verify = () =>
    start(async () => {
      setError(null);
      const res = await signIn("phone-otp", { phone, code, redirect: false });
      if (!res || res.error) return setError("That code is incorrect or has expired");
      // A full navigation so every server component and the header pick up the new session.
      window.location.assign(callbackUrl);
    });

  const errorEl = error && (
    <p id={`${id}-err`} role="alert" className="mt-2 text-xs leading-4 text-ink-900">
      {error}
    </p>
  );

  if (step === "phone") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        noValidate
      >
        <h1 className="text-base leading-6 font-medium text-ink-900">Login or Sign Up</h1>
        <p className="text-xs leading-4 text-ink-700">{reason}</p>
        <label htmlFor={id} className="sr-only">
          Mobile number
        </label>
        <div className="mt-5 flex h-10 items-center rounded-sm border border-line-strong focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-500">
          <span className="pl-3 text-sm text-ink-700">+91 -</span>
          <input
            id={id}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={14}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter Mobile Number"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-err` : undefined}
            className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-ink-900 placeholder:text-ink-500 focus:outline-none"
          />
        </div>
        {errorEl}
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Sending code…" : "Continue"}
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        verify();
      }}
      noValidate
    >
      <button
        type="button"
        onClick={() => {
          setStep("phone");
          setError(null);
        }}
        className="-ml-1 flex items-center gap-0.5 text-xs text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <ChevronLeft aria-hidden size={16} />
        Change number
      </button>
      <h1 className="mt-2 text-base leading-6 font-medium text-ink-900">Enter OTP</h1>
      <p className="text-xs leading-4 text-ink-700">
        Sent to <span className="font-medium">+91 {phone}</span>
      </p>
      <label htmlFor={id} className="sr-only">
        6-digit code
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        placeholder="6-digit code"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`${input} mt-5 tracking-[0.3em]`}
      />
      {errorEl}
      <button type="submit" disabled={pending || code.length !== 6} className={primary}>
        {pending ? "Verifying…" : "Verify & Continue"}
      </button>
      <p className="mt-3 text-center text-xs text-ink-500">
        {wait > 0 ? (
          `Resend code in ${wait}s`
        ) : (
          <button type="button" onClick={send} disabled={pending} className="font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            Resend code
          </button>
        )}
      </p>
    </form>
  );
}
