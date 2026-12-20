import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { assertSameOrigin, clientIp, json, parseBody, route } from "@/lib/http";
import { forgotSchema } from "@/lib/validation";
import { normalizeEmail } from "@/lib/auth";
import { randomToken, sha256 } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";
import { APP_NAME, appUrl } from "@/lib/config";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  rateLimit(`forgot:${clientIp(req)}`, 5, 60 * 60 * 1000);
  const { email } = await parseBody(req, forgotSchema);
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, normalizeEmail(email))).limit(1);
  if (user) {
    const token = randomToken();
    await db.insert(passwordResets).values({ userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) });
    const link = `${appUrl()}/reset-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: `Reset your ${APP_NAME} password`,
      text: `Use this link to choose a new password. It works for one hour: ${link}`,
      html: `<p>Use this link to choose a new password. It works for one hour.</p><p><a href="${link}">Choose a new password</a></p>`,
    });
  }
  // Same answer either way, so nobody can test which emails have accounts.
  return json({ ok: true });
});
