"use client";
import Link from "next/link";
import { useState } from "react";
import { useCheckout } from "./useCheckout";

type Props = { loggedIn: boolean; currentPlan?: string; lifetimeSeatsLeft: number; lifetimeSeatsTotal: number };

const Check = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" fill="currentColor" aria-hidden="true">
    <path d="M7.7 13.3 4.4 10l-1.1 1.1 4.4 4.4 9-9-1.1-1.1z" />
  </svg>
);

export function PricingTable({ loggedIn, currentPlan, lifetimeSeatsLeft, lifetimeSeatsTotal }: Props) {
  const [yearly, setYearly] = useState(false);
  const { start, busy, error } = useCheckout();

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      per: "",
      blurb: "Try it on a real idea.",
      features: ["6 credits to start (one short ebook)", "Up to 5 chapters per ebook", "3 themes", "PDF and Markdown export", "Small Pagemint credit in the footer"],
      cta: loggedIn ? null : { label: "Start free", href: "/signup" },
    },
    {
      id: "starter",
      item: yearly ? "starter_yearly" : "starter_monthly",
      name: "Starter",
      price: yearly ? "$190" : "$19",
      per: yearly ? "/year" : "/month",
      note: yearly ? "2 months free" : undefined,
      blurb: "For creators shipping a few lead magnets a month.",
      features: ["60 credits a month (about 6 to 10 ebooks)", "Up to 12 chapters per ebook", "All 8 themes", "No Pagemint branding", "Clickable call-to-action page", "Unused credits roll over (up to 2 months)"],
    },
    {
      id: "pro",
      item: yearly ? "pro_yearly" : "pro_monthly",
      name: "Pro",
      price: yearly ? "$390" : "$39",
      per: yearly ? "/year" : "/month",
      note: yearly ? "2 months free" : undefined,
      highlight: true,
      blurb: "For agencies, KDP publishers and product sellers.",
      features: ["200 credits a month (about 20 to 40 ebooks)", "Up to 20 chapters per ebook", "All 8 themes, 6×9 KDP interiors", "No Pagemint branding", "Priority support", "Unused credits roll over (up to 2 months)"],
    },
  ] as const;

  return (
    <div>
      <div className="mx-auto mb-8 flex w-fit items-center gap-1 rounded-full bg-white p-1 ring-1 ring-black/10" role="group" aria-label="Billing period">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)} className={`rounded-full px-4 py-2 text-sm font-semibold ${!yearly ? "bg-ink text-white" : "text-ink-soft"}`}>Monthly</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)} className={`rounded-full px-4 py-2 text-sm font-semibold ${yearly ? "bg-ink text-white" : "text-ink-soft"}`}>Yearly <span className="text-mint-600">save 17%</span></button>
      </div>
      {error && <p role="alert" className="mx-auto mb-6 max-w-xl rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {plans.map((p) => {
          const isCurrent = currentPlan === p.id;
          return (
            <div key={p.id} className={`card relative flex flex-col p-6 ${"highlight" in p && p.highlight ? "ring-2 ring-mint-500" : ""}`}>
              {"highlight" in p && p.highlight && <span className="absolute -top-3 left-6 rounded-full bg-mint-600 px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-ink-soft">{p.blurb}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold">{p.price}</span>
                <span className="text-sm text-ink-soft">{p.per}</span>
                {"note" in p && p.note && <span className="ml-2 rounded-full bg-mint-100 px-2 py-0.5 text-xs font-semibold text-mint-800">{p.note}</span>}
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check />{f}</li>
                ))}
              </ul>
              <div className="mt-6">
                {isCurrent ? (
                  <span className="btn btn-ghost w-full cursor-default">Your current plan</span>
                ) : "item" in p ? (
                  loggedIn ? (
                    <button type="button" className={`btn w-full ${"highlight" in p && p.highlight ? "btn-primary" : "btn-dark"}`} disabled={!!busy} onClick={() => start(p.item)}>
                      {busy === p.item ? "Opening checkout…" : `Choose ${p.name}`}
                    </button>
                  ) : (
                    <Link href={`/signup?plan=${p.item}`} className={`btn w-full ${"highlight" in p && p.highlight ? "btn-primary" : "btn-dark"}`}>Choose {p.name}</Link>
                  )
                ) : p.cta ? (
                  <Link href={p.cta.href} className="btn btn-ghost w-full">{p.cta.label}</Link>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {lifetimeSeatsLeft > 0 && currentPlan !== "lifetime" && (
        <div className="card mt-8 flex flex-col items-start gap-5 bg-mint-950 p-6 text-white ring-0 sm:p-8 md:flex-row md:items-center">
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-mint-300">Founding member deal</p>
            <h3 className="mt-1 font-display text-2xl font-bold">Pay once, get 60 credits every month, for life</h3>
            <p className="mt-2 text-sm text-mint-100/85">
              $129 one time. Starter features forever. Only {lifetimeSeatsTotal} seats, then it&apos;s gone: {lifetimeSeatsLeft} left.
            </p>
          </div>
          {loggedIn ? (
            <button type="button" className="btn btn-primary w-full md:w-auto" disabled={!!busy} onClick={() => start("lifetime")}>
              {busy === "lifetime" ? "Opening checkout…" : "Get lifetime access"}
            </button>
          ) : (
            <Link href="/signup?plan=lifetime" className="btn btn-primary w-full md:w-auto">Get lifetime access</Link>
          )}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { item: "credits_30", label: "30 credits", price: "$9" },
          { item: "credits_100", label: "100 credits", price: "$24" },
        ].map((c) => (
          <div key={c.item} className="card flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-semibold">{c.label} top-up</p>
              <p className="text-sm text-ink-soft">One-time, never expires. {c.price}</p>
            </div>
            {loggedIn ? (
              <button type="button" className="btn btn-ghost shrink-0" disabled={!!busy} onClick={() => start(c.item)}>{busy === c.item ? "Opening…" : "Buy"}</button>
            ) : (
              <Link href={`/signup?plan=${c.item}`} className="btn btn-ghost shrink-0">Buy</Link>
            )}
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-ink-soft">1 credit writes 1 chapter. Planning outlines and downloading PDFs are free. Prices in USD. Cancel any time.</p>
    </div>
  );
}
