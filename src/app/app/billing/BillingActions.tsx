"use client";
import { useState } from "react";
import { useCheckout } from "@/components/useCheckout";

export function BillingActions({ hasCustomer }: { hasCustomer: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!hasCustomer) return <p className="text-sm text-ink-soft">Nothing here until your first purchase.</p>;
  return (
    <div>
      <button
        type="button"
        className="btn btn-ghost w-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await fetch("/api/billing/portal", { method: "POST" });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.url) window.location.href = data.url;
          else {
            setError(data.error ?? "Couldn't open billing.");
            setBusy(false);
          }
        }}
      >
        {busy ? "Opening…" : "Manage billing"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function ContinueCheckout({ item, label, price, recurring, yearly }: { item: string; label: string; price: number; recurring: boolean; yearly: boolean }) {
  const { start, busy, error } = useCheckout();
  return (
    <div className="card flex flex-col gap-4 p-5 ring-2 ring-mint-500 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">Continue to checkout: {label}</p>
        <p className="text-sm text-ink-soft">${price} {recurring ? (yearly ? "a year" : "a month") : "one time"}. Secure payment by Stripe.</p>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </div>
      <button type="button" className="btn btn-primary" disabled={!!busy} onClick={() => start(item)}>{busy ? "Opening checkout…" : "Continue to checkout"}</button>
    </div>
  );
}
