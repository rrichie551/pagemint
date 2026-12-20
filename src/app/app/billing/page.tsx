import { getCurrentUser } from "@/lib/auth";
import { CATALOG, PLANS, lifetimeSeats, type CheckoutItem } from "@/lib/plans";
import { seatsLeftSafe } from "@/lib/seats";
import { stripeConfigured } from "@/lib/stripe";
import { PricingTable } from "@/components/PricingTable";
import { BillingActions, ContinueCheckout } from "./BillingActions";

export const metadata = { title: "Plan & billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = (await getCurrentUser())!;
  const sp = await searchParams;
  const seats = await seatsLeftSafe();
  const plan = PLANS[user.plan];
  const pending = sp.plan && sp.plan in CATALOG ? CATALOG[sp.plan as CheckoutItem] : null;
  const success = sp.success && sp.success in CATALOG ? CATALOG[sp.success as CheckoutItem] : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Plan & billing</h1>
        <p className="mt-1 text-ink-soft">1 credit writes 1 chapter. Outlines and downloads are free.</p>
      </div>
      {success && (
        <p role="status" className="rounded-xl bg-mint-50 px-4 py-3 text-mint-900 ring-1 ring-mint-200">
          Thank you! Your {success.label} purchase went through. Your credits can take a few seconds to show up. Refresh if you don&apos;t see them yet.
        </p>
      )}
      {sp.canceled && <p role="status" className="rounded-xl bg-white px-4 py-3 ring-1 ring-black/10">Checkout was cancelled. You haven&apos;t been charged.</p>}
      {!stripeConfigured() && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">Payments aren&apos;t switched on yet on this server.</p>}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-ink-soft">Current plan</p>
          <p className="mt-1 font-display text-2xl font-bold">{plan.name}</p>
          {user.currentPeriodEnd && user.subscriptionStatus && <p className="mt-1 text-xs text-ink-soft">Status: {user.subscriptionStatus}. Renews or ends {user.currentPeriodEnd.toLocaleDateString("en-US", { dateStyle: "medium" })}.</p>}
        </div>
        <div className="card p-5">
          <p className="text-sm text-ink-soft">Credits</p>
          <p className="mt-1 font-display text-2xl font-bold" data-testid="billing-credits">{user.credits}</p>
          <p className="mt-1 text-xs text-ink-soft">{plan.monthlyCredits ? `${plan.monthlyCredits} added each month.` : "Upgrade for monthly credits."}</p>
        </div>
        <div className="card flex flex-col justify-between gap-3 p-5">
          <p className="text-sm text-ink-soft">Invoices, card and cancellation</p>
          <BillingActions hasCustomer={!!user.stripeCustomerId} />
        </div>
      </div>

      {pending && <ContinueCheckout item={pending.item} label={pending.label} price={pending.priceUsd} recurring={pending.mode === "subscription"} yearly={pending.item.endsWith("yearly")} />}

      <PricingTable loggedIn currentPlan={user.plan} lifetimeSeatsLeft={seats} lifetimeSeatsTotal={lifetimeSeats()} />
    </div>
  );
}
