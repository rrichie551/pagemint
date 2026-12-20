import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { assertSameOrigin, clientIp, HttpError, json, parseBody, route } from "@/lib/http";
import { resetSchema } from "@/lib/validation";
import { hashPassword, sha256 } from "@/lib/password";
import { setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  rateLimit(`reset:${clientIp(req)}`, 10, 60 * 60 * 1000);
  const { token, password } = await parseBody(req, resetSchema);
  const db = await getDb();
  const [row] = await db
    .update(passwordResets)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResets.tokenHash, sha256(token)), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())))
    .returning();
  if (!row) throw new HttpError(400, "This reset link has expired or was already used. Ask for a new one.", "bad_token");
  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, row.userId));
  await setSessionCookie(row.userId);
  return json({ ok: true });
});
