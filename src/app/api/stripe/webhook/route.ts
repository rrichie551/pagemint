import type Stripe from "stripe";
import { getStripe, processStripeEvent } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return Response.json({ error: "Webhook not configured." }, { status: 400 });
  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return Response.json({ error: "Bad signature." }, { status: 400 });
  }
  try {
    const result = await processStripeEvent(event);
    return Response.json({ received: true, result });
  } catch (err) {
    console.error("[pagemint] webhook failed", event.type, err);
    return Response.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}
