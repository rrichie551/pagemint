import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export type Plan = "free" | "starter" | "pro" | "lifetime";
export type EbookKind = "lead_magnet" | "ebook" | "guide" | "workbook" | "checklist";
export type EbookStatus = "outline" | "writing" | "ready";

export type OutlineChapter = { title: string; summary: string; keyPoints: string[] };

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull().default(""),
    plan: text("plan").$type<Plan>().notNull().default("free"),
    credits: integer("credits").notNull().default(0),
    stripeCustomerId: text("stripe_customer_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    subscriptionStatus: text("subscription_status"),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    lifetimeLastGrantAt: timestamp("lifetime_last_grant_at", { withTimezone: true }),
    referralCode: text("referral_code").notNull(),
    referredBy: uuid("referred_by"),
    referralRewarded: boolean("referral_rewarded").notNull().default(false),
    signupSource: jsonb("signup_source").$type<Record<string, string>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("users_email_idx").on(t.email),
    uniqueIndex("users_referral_code_idx").on(t.referralCode),
    index("users_stripe_customer_idx").on(t.stripeCustomerId),
  ],
);

export const ebooks = pgTable(
  "ebooks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    idea: text("idea").notNull(),
    kind: text("kind").$type<EbookKind>().notNull().default("lead_magnet"),
    audience: text("audience").notNull().default(""),
    tone: text("tone").notNull().default("friendly"),
    language: text("language").notNull().default("English"),
    title: text("title").notNull().default(""),
    subtitle: text("subtitle").notNull().default(""),
    outline: jsonb("outline").$type<OutlineChapter[]>().notNull().default(sql`'[]'::jsonb`),
    status: text("status").$type<EbookStatus>().notNull().default("outline"),
    theme: text("theme").notNull().default("mint"),
    pageSize: text("page_size").notNull().default("letter"),
    length: text("length").$type<"short" | "medium" | "long">().notNull().default("medium"),
    authorName: text("author_name").notNull().default(""),
    ctaTitle: text("cta_title").notNull().default(""),
    ctaText: text("cta_text").notNull().default(""),
    ctaUrl: text("cta_url").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("ebooks_user_idx").on(t.userId)],
);

export const chapters = pgTable(
  "chapters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ebookId: uuid("ebook_id")
      .notNull()
      .references(() => ebooks.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    status: text("status").$type<"pending" | "done">().notNull().default("pending"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("chapters_ebook_position_idx").on(t.ebookId, t.position)],
);

export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(),
    ref: text("ref"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("credit_ledger_user_idx").on(t.userId)],
);

export const stripeEvents = pgTable("stripe_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const passwordResets = pgTable(
  "password_resets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("password_resets_token_idx").on(t.tokenHash)],
);

export type User = typeof users.$inferSelect;
export type Ebook = typeof ebooks.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
