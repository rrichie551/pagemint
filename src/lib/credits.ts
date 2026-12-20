import { and, eq, gte, lt, sql } from "drizzle-orm";
import { getDb, type DB } from "@/db";
import { users, creditLedger, type User } from "@/db/schema";
import { HttpError } from "./http";
import { PLANS } from "./plans";

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

/** Atomically spends credits. Throws 402 when the balance is too low. */
export async function spendCredits(userId: string, amount: number, reason: string, ref?: string, dbArg?: DB): Promise<number> {
  const db = dbArg ?? (await getDb());
  const rows = await db
    .update(users)
    .set({ credits: sql`${users.credits} - ${amount}` })
    .where(and(eq(users.id, userId), gte(users.credits, amount)))
    .returning({ credits: users.credits });
  if (!rows.length) {
    throw new HttpError(402, "You're out of credits. Upgrade or top up to keep writing.", "out_of_credits");
  }
  await db.insert(creditLedger).values({ userId, delta: -amount, reason, ref });
  return rows[0].credits;
}

export async function grantCredits(userId: string, amount: number, reason: string, ref?: string, dbArg?: DB): Promise<number> {
  const db = dbArg ?? (await getDb());
  const rows = await db
    .update(users)
    .set({ credits: sql`${users.credits} + ${amount}` })
    .where(eq(users.id, userId))
    .returning({ credits: users.credits });
  if (amount !== 0) await db.insert(creditLedger).values({ userId, delta: amount, reason, ref });
  return rows[0]?.credits ?? 0;
}

/** Lifetime members get their monthly credits the first time they show up each month. */
export async function refreshLifetimeCredits(user: User): Promise<User> {
  if (user.plan !== "lifetime") return user;
  const last = user.lifetimeLastGrantAt?.getTime() ?? 0;
  if (Date.now() - last < MONTH_MS) return user;
  const db = await getDb();
  const allot = PLANS.lifetime.monthlyCredits;
  const cutoff = new Date(Date.now() - MONTH_MS);
  // Conditional update so two requests at once can't both grant.
  const rows = await db
    .update(users)
    .set({
      credits: sql`least(${users.credits} + ${allot}, greatest(${allot * 2}, ${users.credits}))`,
      lifetimeLastGrantAt: new Date(),
    })
    .where(and(eq(users.id, user.id), sql`(${users.lifetimeLastGrantAt} is null or ${lt(users.lifetimeLastGrantAt, cutoff)})`))
    .returning();
  if (!rows.length) return user;
  await db.insert(creditLedger).values({ userId: user.id, delta: rows[0].credits - user.credits, reason: "lifetime_monthly" });
  return rows[0];
}
