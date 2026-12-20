import type { Plan } from "@/db/schema";

export const SIGNUP_CREDITS = 6;
export const REFERRAL_SIGNUP_BONUS = 3;
export const REFERRER_PAID_BONUS = 20;
export const CHAPTER_CREDIT_COST = 1;
export const OUTLINES_PER_DAY = 25;

export type PlanInfo = {
  id: Plan;
  name: string;
  monthlyCredits: number;
  maxChapters: number;
  watermark: boolean;
  allThemes: boolean;
};

export const PLANS: Record<Plan, PlanInfo> = {
  free: { id: "free", name: "Free", monthlyCredits: 0, maxChapters: 5, watermark: true, allThemes: false },
  starter: { id: "starter", name: "Starter", monthlyCredits: 60, maxChapters: 12, watermark: false, allThemes: true },
  pro: { id: "pro", name: "Pro", monthlyCredits: 200, maxChapters: 20, watermark: false, allThemes: true },
  lifetime: { id: "lifetime", name: "Founding Lifetime", monthlyCredits: 60, maxChapters: 12, watermark: false, allThemes: true },
};

export type CheckoutItem =
  | "starter_monthly"
  | "starter_yearly"
  | "pro_monthly"
  | "pro_yearly"
  | "lifetime"
  | "credits_30"
  | "credits_100";

export type CatalogEntry = {
  item: CheckoutItem;
  mode: "subscription" | "payment";
  plan?: Plan;
  credits?: number;
  priceUsd: number;
  label: string;
  envVar: string;
};

export const CATALOG: Record<CheckoutItem, CatalogEntry> = {
  starter_monthly: { item: "starter_monthly", mode: "subscription", plan: "starter", priceUsd: 19, label: "Starter monthly", envVar: "STRIPE_PRICE_STARTER_MONTHLY" },
  starter_yearly: { item: "starter_yearly", mode: "subscription", plan: "starter", priceUsd: 190, label: "Starter yearly", envVar: "STRIPE_PRICE_STARTER_YEARLY" },
  pro_monthly: { item: "pro_monthly", mode: "subscription", plan: "pro", priceUsd: 39, label: "Pro monthly", envVar: "STRIPE_PRICE_PRO_MONTHLY" },
  pro_yearly: { item: "pro_yearly", mode: "subscription", plan: "pro", priceUsd: 390, label: "Pro yearly", envVar: "STRIPE_PRICE_PRO_YEARLY" },
  lifetime: { item: "lifetime", mode: "payment", plan: "lifetime", priceUsd: 129, label: "Founding lifetime", envVar: "STRIPE_PRICE_LIFETIME" },
  credits_30: { item: "credits_30", mode: "payment", credits: 30, priceUsd: 9, label: "30 credits", envVar: "STRIPE_PRICE_CREDITS_30" },
  credits_100: { item: "credits_100", mode: "payment", credits: 100, priceUsd: 24, label: "100 credits", envVar: "STRIPE_PRICE_CREDITS_100" },
};

export function lifetimeSeats(): number {
  return Number(process.env.LIFETIME_SEATS ?? 300);
}

export function priceIdFor(item: CheckoutItem): string | undefined {
  return process.env[CATALOG[item].envVar] || undefined;
}

export function itemForPriceId(priceId: string): CheckoutItem | undefined {
  return (Object.keys(CATALOG) as CheckoutItem[]).find((k) => priceIdFor(k) === priceId);
}

/** Credits roll over, but never past twice the monthly allotment. */
export function cappedGrant(current: number, grant: number, allotment: number): number {
  const cap = Math.max(allotment * 2, current);
  return Math.min(current + grant, cap) - current;
}
