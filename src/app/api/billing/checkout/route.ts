import { assertSameOrigin, json, parseBody, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { createCheckoutSession } from "@/lib/stripe";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { item } = await parseBody(req, checkoutSchema);
  return json({ url: await createCheckoutSession(user, item) });
});
