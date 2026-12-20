import { assertSameOrigin, clientIp, json, parseBody, route } from "@/lib/http";
import { signupSchema } from "@/lib/validation";
import { createUser, setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";
import { APP_NAME, appUrl } from "@/lib/config";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  rateLimit(`signup:${clientIp(req)}`, 10, 60 * 60 * 1000);
  const body = await parseBody(req, signupSchema);
  const cookieRef = req.headers.get("cookie")?.match(/(?:^|;\s*)pm_ref=([a-z0-9]+)/)?.[1];
  const user = await createUser({ ...body, referralCode: body.ref || cookieRef || null });
  await setSessionCookie(user.id);
  void sendEmail({
    to: user.email,
    subject: `Welcome to ${APP_NAME}`,
    text: `Thanks for joining ${APP_NAME}. You have ${user.credits} free credits waiting. Start your first ebook: ${appUrl()}/app/new`,
    html: `<p>Thanks for joining ${APP_NAME}.</p><p>You have <b>${user.credits} free credits</b> waiting.</p><p><a href="${appUrl()}/app/new">Start your first ebook</a></p>`,
  }).catch(() => {});
  return json({ ok: true, user: { id: user.id, email: user.email, credits: user.credits } }, 201);
});
