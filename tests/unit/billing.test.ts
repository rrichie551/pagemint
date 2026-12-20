import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { getDb, type DB } from "@/db";
import { creditLedger, users } from "@/db/schema";
import { createUser } from "@/lib/auth";
import { grantCredits, spendCredits, refreshLifetimeCredits } from "@/lib/credits";
import { processStripeEvent } from "@/lib/stripe";
import { cappedGrant, SIGNUP_CREDITS, REFERRAL_SIGNUP_BONUS, REFERRER_PAID_BONUS } from "@/lib/plans";
import { POST as webhook } from "@/app/api/stripe/webhook/route";

let db: DB;
let n = 0;
const ev = (type: string, object: Record<string, unknown>) => ({ id: `evt_${++n}_${Date.now()}`, type, data: { object } }) as unknown as Stripe.Event;
const fresh = async (id: string) => (await db.select().from(users).where(eq(users.id, id)))[0];

beforeAll(async () => {
  db = await getDb();
});

describe("credits", () => {
  it("gives sign-up credits and logs them", async () => {
    const u = await createUser({ email: "credits@test.dev", password: "password123" });
    expect(u.credits).toBe(SIGNUP_CREDITS);
    const ledger = await db.select().from(creditLedger).where(eq(creditLedger.userId, u.id));
    expect(ledger.map((l) => l.reason)).toEqual(["signup"]);
  });
  it("spends atomically and refuses to go below zero", async () => {
    const u = await createUser({ email: "spend@test.dev", password: "password123" });
    const results = await Promise.allSettled(Array.from({ length: 10 }, () => spendCredits(u.id, 1, "chapter")));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(SIGNUP_CREDITS);
    const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(rejected.reason.status).toBe(402);
    expect((await fresh(u.id)).credits).toBe(0);
    await grantCredits(u.id, 5, "test");
    expect((await fresh(u.id)).credits).toBe(5);
  });
  it("caps rollover at twice the allotment", () => {
    expect(cappedGrant(0, 60, 60)).toBe(60);
    expect(cappedGrant(100, 60, 60)).toBe(20);
    expect(cappedGrant(500, 60, 60)).toBe(0);
  });
  it("rejects duplicate emails, case-insensitively", async () => {
    await expect(createUser({ email: "Dupe@Test.dev", password: "password123" })).resolves.toBeTruthy();
    await expect(createUser({ email: "dupe@test.dev", password: "password123" })).rejects.toMatchObject({ status: 409 });
  });
});

describe("referrals", () => {
  it("gives the new user a bonus and the referrer credits on their first payment, once", async () => {
    const referrer = await createUser({ email: "ref-owner@test.dev", password: "password123" });
    const friend = await createUser({ email: "ref-friend@test.dev", password: "password123", referralCode: referrer.referralCode });
    expect(friend.credits).toBe(SIGNUP_CREDITS + REFERRAL_SIGNUP_BONUS);
    expect(friend.referredBy).toBe(referrer.id);
    const pay = () => ev("checkout.session.completed", { payment_status: "paid", metadata: { userId: friend.id, item: "credits_30" }, customer: "cus_friend" });
    await processStripeEvent(pay(), db);
    await processStripeEvent(pay(), db);
    expect((await fresh(referrer.id)).credits).toBe(SIGNUP_CREDITS + REFERRER_PAID_BONUS);
  });
  it("ignores unknown referral codes", async () => {
    const u = await createUser({ email: "ref-none@test.dev", password: "password123", referralCode: "nope1234" });
    expect(u.referredBy).toBeNull();
    expect(u.credits).toBe(SIGNUP_CREDITS);
  });
});

describe("stripe events", () => {
  it("starts a subscription, renews it with capped rollover, and cancels it", async () => {
    const u = await createUser({ email: "sub@test.dev", password: "password123" });
    const started = ev("checkout.session.completed", { payment_status: "paid", metadata: { userId: u.id, item: "starter_monthly" }, customer: "cus_sub", subscription: "sub_1" });
    expect(await processStripeEvent(started, db)).toBe("checkout:starter_monthly");
    expect(await processStripeEvent(started, db)).toBe("duplicate");
    let row = await fresh(u.id);
    expect(row.plan).toBe("starter");
    expect(row.credits).toBe(SIGNUP_CREDITS + 60);
    expect(row.stripeCustomerId).toBe("cus_sub");

    const renew = () => ev("invoice.paid", { billing_reason: "subscription_cycle", customer: "cus_sub", lines: { data: [{ pricing: { price_details: { price: "price_starter_m" } } }] } });
    await processStripeEvent(renew(), db);
    row = await fresh(u.id);
    expect(row.credits).toBe(120); // capped at 2 x 60
    expect(await processStripeEvent(ev("invoice.paid", { billing_reason: "subscription_create", customer: "cus_sub" }), db)).toBe("ignored_invoice");

    await processStripeEvent(ev("customer.subscription.updated", { id: "sub_1", customer: "cus_sub", status: "active", metadata: {}, items: { data: [{ price: { id: "price_pro_m" }, current_period_end: 1893456000 }] } }), db);
    row = await fresh(u.id);
    expect(row.plan).toBe("pro");
    expect(row.currentPeriodEnd?.getTime()).toBe(1893456000 * 1000);

    await processStripeEvent(ev("customer.subscription.deleted", { id: "sub_1", customer: "cus_sub", status: "canceled", metadata: {}, items: { data: [] } }), db);
    row = await fresh(u.id);
    expect(row.plan).toBe("free");
    expect(row.stripeSubscriptionId).toBeNull();
    expect(row.credits).toBe(120); // keeps what they paid for
  });
  it("grants lifetime access and refreshes it monthly, once", async () => {
    const u = await createUser({ email: "life@test.dev", password: "password123" });
    await processStripeEvent(ev("checkout.session.completed", { payment_status: "paid", metadata: { userId: u.id, item: "lifetime" }, customer: "cus_life" }), db);
    let row = await fresh(u.id);
    expect(row.plan).toBe("lifetime");
    expect(row.credits).toBe(SIGNUP_CREDITS + 60);
    expect((await refreshLifetimeCredits(row)).credits).toBe(row.credits); // too soon
    await db.update(users).set({ lifetimeLastGrantAt: new Date(Date.now() - 31 * 864e5) }).where(eq(users.id, u.id));
    row = await fresh(u.id);
    const [a, b] = await Promise.all([refreshLifetimeCredits(row), refreshLifetimeCredits(row)]);
    expect((await fresh(u.id)).credits).toBe(120);
    expect([a.credits, b.credits]).toContain(120);
    // A cancelled subscription never downgrades a lifetime member.
    await processStripeEvent(ev("customer.subscription.deleted", { id: "sub_x", customer: "cus_life", metadata: {}, items: { data: [] } }), db);
    expect((await fresh(u.id)).plan).toBe("lifetime");
  });
  it("ignores unpaid sessions and unknown users", async () => {
    expect(await processStripeEvent(ev("checkout.session.completed", { payment_status: "unpaid", metadata: {} }), db)).toBe("unpaid");
    expect(await processStripeEvent(ev("checkout.session.completed", { payment_status: "paid", metadata: { userId: "00000000-0000-0000-0000-000000000000", item: "credits_30" } }), db)).toBe("unknown_user_or_item");
  });
});

describe("webhook endpoint", () => {
  it("accepts correctly signed events and rejects forged ones", async () => {
    const u = await createUser({ email: "hook@test.dev", password: "password123" });
    const payload = JSON.stringify({ id: "evt_hook_1", object: "event", type: "checkout.session.completed", data: { object: { object: "checkout.session", payment_status: "paid", metadata: { userId: u.id, item: "credits_100" }, customer: "cus_hook" } } });
    const stripe = new Stripe("sk_test_unit_dummy");
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_unit_test_secret" });
    const ok = await webhook(new Request("http://x/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } }));
    expect(ok.status).toBe(200);
    expect((await fresh(u.id)).credits).toBe(SIGNUP_CREDITS + 100);
    const bad = await webhook(new Request("http://x/api/stripe/webhook", { method: "POST", body: payload.replace("credits_100", "credits_30"), headers: { "stripe-signature": header } }));
    expect(bad.status).toBe(400);
  });
});
