/**
 * Creates Pagemint's products and prices in your Stripe account and prints the .env lines.
 * Run it with a TEST key first:   STRIPE_SECRET_KEY=sk_test_... npm run stripe:setup
 * Add a webhook endpoint too:     ... npm run stripe:setup -- --webhook https://yourdomain.com/api/stripe/webhook
 * Running it again creates new prices; it doesn't change existing ones.
 */
import Stripe from "stripe";
import { CATALOG, type CheckoutItem } from "../src/lib/plans";

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("Set STRIPE_SECRET_KEY first (use a test key: sk_test_...).");
  process.exit(1);
}
const stripe = new Stripe(key);
const mode = key.startsWith("sk_live") ? "LIVE" : "test";

async function main() {
  console.log(`Creating Pagemint products in ${mode} mode…\n`);
  const products: Record<string, Stripe.Product> = {};
  const product = async (name: string, description: string) =>
    (products[name] ??= await stripe.products.create({ name, description }));

  const lines: string[] = [];
  for (const item of Object.keys(CATALOG) as CheckoutItem[]) {
    const e = CATALOG[item];
    const p =
      e.plan === "starter"
        ? await product("Pagemint Starter", "60 credits a month, all themes, no branding")
        : e.plan === "pro"
          ? await product("Pagemint Pro", "200 credits a month, all themes, no branding, priority support")
          : e.plan === "lifetime"
            ? await product("Pagemint Founding Lifetime", "60 credits every month, for life")
            : await product(`Pagemint ${e.credits} credits`, "One-time credit top-up. Never expires.");
    const price = await stripe.prices.create({
      product: p.id,
      currency: "usd",
      unit_amount: e.priceUsd * 100,
      ...(e.mode === "subscription" ? { recurring: { interval: item.endsWith("yearly") ? "year" : "month" } } : {}),
      nickname: e.label,
    });
    lines.push(`${e.envVar}=${price.id}`);
  }

  const i = process.argv.indexOf("--webhook");
  if (i > -1 && process.argv[i + 1]) {
    const hook = await stripe.webhookEndpoints.create({
      url: process.argv[i + 1],
      enabled_events: ["checkout.session.completed", "invoice.paid", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"],
    });
    lines.push(`STRIPE_WEBHOOK_SECRET=${hook.secret}`);
  }
  console.log("Add these lines to your .env:\n");
  console.log(lines.join("\n"));
  console.log("\nAlso turn on the customer portal (cancel, update card, switch plans): https://dashboard.stripe.com/settings/billing/portal");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
