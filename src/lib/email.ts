import { APP_NAME } from "./config";

type Mail = { to: string; subject: string; html: string; text: string };

/** Sends through Resend when RESEND_API_KEY is set (3,000 free emails a month); otherwise logs. */
export async function sendEmail(mail: Mail): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `${APP_NAME} <hello@example.com>`;
  if (!key) {
    if (process.env.NODE_ENV !== "test") console.info(`[pagemint] email (not sent, no RESEND_API_KEY) to=${mail.to} subject="${mail.subject}"\n${mail.text}`);
    return { sent: false };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) {
    console.error("[pagemint] email failed", res.status, await res.text().catch(() => ""));
    return { sent: false };
  }
  return { sent: true };
}
