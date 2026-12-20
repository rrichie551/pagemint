import Stripe from "stripe";
import { eq, sql } from "drizzle-orm";
import { getDb, type DB } from "@/db";
import { users, stripeEvents, type User } from "@/db/schema";
import { HttpError } from "./http";
import { appUrl } from "./config";
import { CATALOG, PLANS, REFERRER_PAID_BONUS, cappedGrant, itemForPriceId, lifetimeSeats, priceIdFor, type CheckoutItem } from "./plans";
import { grantCredits } from "./credits";

let client: Stripe | null = null;

export function stripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(503, "Payments aren't switched on yet.", "payments_not_configured");
  if (!client) client = new Stripe(key, { appInfo: { name: "Pagemint" } });
  return client;
}

async function stripeCall<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) throw err;
    console.error("[pagemint] stripe error", (err as Error).message);
    throw new HttpError(502, "Couldn't reach our payment provider. Please try again in a moment.", "stripe_error");
  }
}

export async function lifetimeSeatsLeft(db?: DB): Promise<number> {
  const d = db ?? (await getDb());
  const [row] = await d.select({ n: sql<number>`count(*)::int` }).from(users).where(eq(users.plan, "lifetime"));
  return Math.max(0, lifetimeSeats() - (row?.n ?? 0));
}

export async function createCheckoutSession(user: User, item: CheckoutItem): Promise<string> {
  const entry = CATALOG[item];
  const price = priceIdFor(item);
  if (!price) throw new HttpError(503, `Payments aren't switched on yet (missing ${entry.envVar}).`, "price_not_configured");
  if (item === "lifetime") {
    if (user.plan === "lifetime") throw new HttpError(400, "You already have lifetime access.", "already_lifetime");
    if ((await lifetimeSeatsLeft()) <= 0) throw new HttpError(410, "The founding lifetime deal is sold out.", "sold_out");
  }
  if (entry.mode === "subscription" && user.stripeSubscriptionId && user.subscriptionStatus === "active") {
    throw new HttpError(400, "You already have a plan. Use Manage billing to switch plans.", "already_subscribed");
  }
  const stripe = getStripe();
  const base = appUrl();
  const session = await stripeCall(() => stripe.checkout.sessions.create({
    mode: entry.mode,
    line_items: [{ price, quantity: 1 }],
    client_reference_id: user.id,
    metadata: { userId: user.id, item },
    ...(entry.mode === "subscription" ? { subscription_data: { metadata: { userId: user.id, item } } } : { invoice_creation: { enabled: true } }),
    ...(user.stripeCustomerId ? { customer: user.stripeCustomerId } : { customer_email: user.email }),
    ...(entry.mode === "payment" && !user.stripeCustomerId ? { customer_creation: "always" as const } : {}),
    allow_promotion_codes: true,
    success_url: `${base}/app/billing?success=${item}`,
    cancel_url: `${base}/app/billing?canceled=1`,
  }));
  if (!session.url) throw new HttpError(502, "Stripe didn't return a checkout page.", "stripe_no_url");
  return session.url;
}

export async function createPortalSession(user: User): Promise<string> {
  if (!user.stripeCustomerId) throw new HttpError(400, "You don't have any billing history yet.", "no_customer");
  const stripe = getStripe();
  const session = await stripeCall(() => stripe.billingPortal.sessions.create({ customer: user.stripeCustomerId!, return_url: `${appUrl()}/app/billing` }));
  return session.url;
}

function periodEnd(sub: Stripe.Subscription): Date | null {
  const legacy = (sub as unknown as { current_period_end?: number }).current_period_end;
  const fromItem = sub.items?.data?.[0]?.current_period_end;
  const ts = legacy ?? fromItem;
  return ts ? new Date(ts * 1000) : null;
}

async function rewardReferrer(db: DB, user: User) {
  if (!user.referredBy || user.referralRewarded) return;
  const rows = await db.update(users).set({ referralRewarded: true }).where(sql`${users.id} = ${user.id} and ${users.referralRewarded} = false`).returning({ id: users.id });
  if (rows.length) await grantCredits(user.referredBy, REFERRER_PAID_BONUS, "referral_reward", user.id, db);
}

async function userByCustomer(db: DB, customerId: string | null | undefined, fallbackUserId?: string | null) {
  if (fallbackUserId) {
    const [u] = await db.select().from(users).where(eq(users.id, fallbackUserId)).limit(1);
    if (u) return u;
  }
  if (!customerId) return null;
  const [u] = await db.select().from(users).where(eq(users.stripeCustomerId, customerId)).limit(1);
  return u ?? null;
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : v?.id ?? null);

/** Applies one Stripe event. Safe to call twice with the same event. Returns what it did, for logs and tests. */
export async function processStripeEvent(event: Stripe.Event, dbArg?: DB): Promise<string> {
  const db = dbArg ?? (await getDb());
  const fresh = await db.insert(stripeEvents).values({ id: event.id, type: event.type }).onConflictDoNothing().returning({ id: stripeEvents.id });
  if (!fresh.length) return "duplicate";

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return "unpaid";
      const userId = s.metadata?.userId ?? s.client_reference_id;
      const item = s.metadata?.item as CheckoutItem | undefined;
      const user = await userByCustomer(db, idOf(s.customer), userId);
      if (!user || !item || !CATALOG[item]) return "unknown_user_or_item";
      const entry = CATALOG[item];
      const customerId = idOf(s.customer) ?? user.stripeCustomerId;

      if (entry.mode === "subscription" && entry.plan) {
        const allot = PLANS[entry.plan].monthlyCredits;
        await db
          .update(users)
          .set({ plan: user.plan === "lifetime" ? "lifetime" : entry.plan, stripeCustomerId: customerId, stripeSubscriptionId: idOf(s.subscription), subscriptionStatus: "active" })
          .where(eq(users.id, user.id));
        await grantCredits(user.id, cappedGrant(user.credits, allot, allot), `plan_${entry.plan}_start`, event.id, db);
      } else if (item === "lifetime") {
        await db.update(users).set({ plan: "lifetime", stripeCustomerId: customerId, lifetimeLastGrantAt: new Date() }).where(eq(users.id, user.id));
        await grantCredits(user.id, PLANS.lifetime.monthlyCredits, "lifetime_start", event.id, db);
      } else if (entry.credits) {
        await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, user.id));
        await grantCredits(user.id, entry.credits, `pack_${item}`, event.id, db);
      }
      await rewardReferrer(db, user);
      return `checkout:${item}`;
    }
    case "invoice.paid": {
      const inv = event.data.object as Stripe.Invoice;
      if (inv.billing_reason !== "subscription_cycle") return "ignored_invoice";
      const user = await userByCustomer(db, idOf(inv.customer));
      if (!user) return "unknown_customer";
      const linePrice = (inv.lines?.data?.[0] as unknown as { pricing?: { price_details?: { price?: string } }; price?: { id: string } })?.pricing?.price_details?.price
        ?? (inv.lines?.data?.[0] as unknown as { price?: { id: string } })?.price?.id;
      const item = linePrice ? itemForPriceId(linePrice) : undefined;
      const plan = item ? CATALOG[item].plan : user.plan;
      if (!plan || plan === "free" || plan === "lifetime") return "no_plan";
      const allot = PLANS[plan].monthlyCredits;
      await grantCredits(user.id, cappedGrant(user.credits, allot, allot), `plan_${plan}_renewal`, event.id, db);
      return `renewal:${plan}`;
    }
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      const sub = event.data.object as Stripe.Subscription;
      const user = await userByCustomer(db, idOf(sub.customer), sub.metadata?.userId);
      if (!user) return "unknown_customer";
      const item = itemForPriceId(sub.items.data[0]?.price?.id ?? "");
      const activeLike = ["active", "trialing", "past_due"].includes(sub.status);
      const plan = user.plan === "lifetime" ? "lifetime" : activeLike && item ? CATALOG[item].plan ?? user.plan : "free";
      await db
        .update(users)
        .set({ plan, stripeSubscriptionId: activeLike ? sub.id : null, subscriptionStatus: sub.status, currentPeriodEnd: periodEnd(sub), stripeCustomerId: idOf(sub.customer) })
        .where(eq(users.id, user.id));
      return `subscription:${sub.status}:${plan}`;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const user = await userByCustomer(db, idOf(sub.customer), sub.metadata?.userId);
      if (!user) return "unknown_customer";
      await db
        .update(users)
        .set({ plan: user.plan === "lifetime" ? "lifetime" : "free", stripeSubscriptionId: null, subscriptionStatus: "canceled" })
        .where(eq(users.id, user.id));
      return "subscription:deleted";
    }
    default:
      return "ignored";
  }
}
