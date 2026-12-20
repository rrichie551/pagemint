import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users, creditLedger, type User } from "@/db/schema";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession } from "./session";
import { hashPassword, referralCode } from "./password";
import { HttpError } from "./http";
import { REFERRAL_SIGNUP_BONUS, SIGNUP_CREDITS } from "./plans";
import { refreshLifetimeCredits } from "./credits";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function setSessionCookie(userId: string) {
  const token = await signSession(userId);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "true",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  const userId = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;
  return refreshLifetimeCredits(user);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please log in.", "unauthenticated");
  return user;
}

export async function createUser(input: {
  email: string;
  password: string;
  name?: string;
  referralCode?: string | null;
  source?: Record<string, string>;
}): Promise<User> {
  const db = await getDb();
  const email = normalizeEmail(input.email);
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) throw new HttpError(409, "An account with this email already exists. Try logging in.", "email_taken");

  let referrerId: string | null = null;
  if (input.referralCode) {
    const [ref] = await db.select({ id: users.id }).from(users).where(eq(users.referralCode, input.referralCode)).limit(1);
    referrerId = ref?.id ?? null;
  }
  const credits = SIGNUP_CREDITS + (referrerId ? REFERRAL_SIGNUP_BONUS : 0);
  const passwordHash = await hashPassword(input.password);

  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email,
        passwordHash,
        name: (input.name ?? "").trim().slice(0, 80),
        credits,
        referralCode: referralCode(),
        referredBy: referrerId,
        signupSource: input.source && Object.keys(input.source).length ? input.source : null,
      })
      .returning();
    await tx.insert(creditLedger).values({ userId: user.id, delta: SIGNUP_CREDITS, reason: "signup" });
    if (referrerId) {
      await tx.insert(creditLedger).values({ userId: user.id, delta: REFERRAL_SIGNUP_BONUS, reason: "referral_signup_bonus", ref: referrerId });
    }
    return user;
  });
}
