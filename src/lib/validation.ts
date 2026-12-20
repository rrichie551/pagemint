import { z } from "zod";
import { TONES } from "./ai/prompts";
import { THEMES } from "./themes";

export const LANGUAGES = ["English", "Spanish", "French", "German", "Portuguese", "Italian", "Dutch"] as const;
export const KINDS = ["lead_magnet", "ebook", "guide", "workbook", "checklist"] as const;
export const LENGTHS = ["short", "medium", "long"] as const;
export const PAGE_SIZE_IDS = ["letter", "a4", "kdp6x9"] as const;

const email = z.email("Enter a valid email address.").max(254);
const password = z.string().min(8, "Use at least 8 characters for your password.").max(200);

export const signupSchema = z.object({
  email,
  password,
  name: z.string().max(80).optional(),
  ref: z.string().max(40).optional().nullable(),
  source: z.record(z.string(), z.string().max(200)).optional(),
});
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10).max(200), password });

const httpUrl = z
  .string()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+/i.test(v), "Use a full link that starts with https://");

export const createEbookSchema = z.object({
  idea: z.string().trim().min(10, "Describe your idea in at least a sentence (10+ characters).").max(3000),
  kind: z.enum(KINDS).default("lead_magnet"),
  audience: z.string().trim().max(200).default(""),
  tone: z.enum(TONES).default("friendly"),
  language: z.enum(LANGUAGES).default("English"),
  chapterCount: z.number().int().min(3).max(20).default(5),
  length: z.enum(LENGTHS).default("medium"),
  pageSize: z.enum(PAGE_SIZE_IDS).default("letter"),
  theme: z.enum(THEMES.map((t) => t.id) as [string, ...string[]]).default("mint"),
});

export const outlineChapterSchema = z.object({
  title: z.string().trim().min(1, "Every chapter needs a title.").max(120),
  summary: z.string().trim().max(400).default(""),
  keyPoints: z.array(z.string().trim().max(160)).max(8).default([]),
});

export const updateEbookSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  subtitle: z.string().trim().max(200).optional(),
  outline: z.array(outlineChapterSchema).min(1).max(20).optional(),
  theme: z.enum(THEMES.map((t) => t.id) as [string, ...string[]]).optional(),
  pageSize: z.enum(PAGE_SIZE_IDS).optional(),
  authorName: z.string().trim().max(80).optional(),
  ctaTitle: z.string().trim().max(120).optional(),
  ctaText: z.string().trim().max(600).optional(),
  ctaUrl: httpUrl.optional(),
});

export const chapterContentSchema = z.object({ content: z.string().max(40000) });
export const checkoutSchema = z.object({
  item: z.enum(["starter_monthly", "starter_yearly", "pro_monthly", "pro_yearly", "lifetime", "credits_30", "credits_100"]),
});
export const titlesSchema = z.object({ topic: z.string().trim().min(3, "Tell us your topic.").max(200), audience: z.string().trim().max(120).default("") });
