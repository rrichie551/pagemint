import { assertSameOrigin, json, route } from "@/lib/http";
import { clearSessionCookie } from "@/lib/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  await clearSessionCookie();
  return json({ ok: true });
});
