import { assertSameOrigin, json, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { createPortalSession } from "@/lib/stripe";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  return json({ url: await createPortalSession(user) });
});
