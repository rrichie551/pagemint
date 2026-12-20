import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { assertSameOrigin, clientIp, HttpError, json, parseBody, route } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { normalizeEmail, setSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const body = await parseBody(req, loginSchema);
  const email = normalizeEmail(body.email);
  rateLimit(`login:${clientIp(req)}`, 20, 15 * 60 * 1000);
  rateLimit(`login-email:${email}`, 8, 15 * 60 * 1000);
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const ok = user ? await verifyPassword(body.password, user.passwordHash) : false;
  if (!user || !ok) throw new HttpError(401, "That email and password don't match. Try again or reset your password.", "bad_credentials");
  await setSessionCookie(user.id);
  return json({ ok: true });
});
