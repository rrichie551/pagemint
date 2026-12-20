import { z } from "zod";
import type { OutlineChapter } from "@/db/schema";
import { HttpError } from "../http";
import { extractJson, getProvider } from "./provider";
import { chapterPrompt, outlinePrompt, titlesPrompt, type ChapterInput, type OutlineInput } from "./prompts";

const outlineSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().default(""),
  chapters: z
    .array(
      z.object({
        title: z.string().min(1),
        summary: z.string().default(""),
        keyPoints: z.array(z.string()).default([]),
      }),
    )
    .min(1),
});

export type GeneratedOutline = { title: string; subtitle: string; chapters: OutlineChapter[] };

const clip = (s: string, n: number) => s.trim().replace(/\s+/g, " ").slice(0, n);

export async function generateOutline(input: OutlineInput): Promise<GeneratedOutline> {
  const { system, prompt } = outlinePrompt(input);
  const provider = getProvider();
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await provider.complete({ system, prompt, json: true, maxTokens: 3000, task: "outline", meta: { ...input } });
      const parsed = outlineSchema.safeParse(extractJson(raw));
      if (!parsed.success) throw new HttpError(502, "The AI answer wasn't in the expected format. Please try again.", "ai_bad_format");
      const chapters = parsed.data.chapters.slice(0, input.chapterCount).map((c) => ({
        title: clip(c.title, 120),
        summary: clip(c.summary, 400),
        keyPoints: c.keyPoints.slice(0, 6).map((p) => clip(p, 160)),
      }));
      return { title: clip(parsed.data.title, 120), subtitle: clip(parsed.data.subtitle, 200), chapters };
    } catch (err) {
      lastErr = err;
      if (!(err instanceof HttpError) || err.code !== "ai_bad_format") break;
    }
  }
  throw lastErr;
}

/** Cleans a model's chapter so it renders well: no top-level headings, no HTML, no code fences around it. */
export function tidyChapter(markdown: string, chapterTitle: string): string {
  let md = markdown.trim();
  const fence = md.match(/^```(?:markdown|md)?\s*([\s\S]*?)```$/i);
  if (fence) md = fence[1].trim();
  md = md.replace(/<[^>]+>/g, "");
  const lines = md.split("\n");
  // Drop a leading heading that only repeats the chapter title.
  const first = lines[0]?.replace(/^#+\s*/, "").replace(/^chapter\s+\d+[:.\s-]*/i, "").trim().toLowerCase();
  if (lines[0]?.startsWith("#") && first && chapterTitle.toLowerCase().includes(first.slice(0, 20))) lines.shift();
  return lines
    .map((l) => (l.startsWith("# ") ? `## ${l.slice(2)}` : l))
    .join("\n")
    .trim();
}

export async function generateChapter(input: ChapterInput): Promise<string> {
  const { system, prompt } = chapterPrompt(input);
  const ch = input.outline[input.position];
  const raw = await getProvider().complete({
    system,
    prompt,
    maxTokens: 4000,
    task: "chapter",
    meta: { chapterTitle: ch.title, kind: input.kind },
  });
  const md = tidyChapter(raw, ch.title);
  if (md.length < 80) throw new HttpError(502, "The AI returned a very short chapter. Please try again.", "ai_too_short");
  return md;
}

const titlesSchema = z.object({
  titles: z.array(z.object({ title: z.string(), subtitle: z.string().default(""), format: z.string().default("Guide") })).min(1),
});

export async function generateTitles(topic: string, audience: string) {
  const { system, prompt } = titlesPrompt(topic, audience);
  const raw = await getProvider().complete({ system, prompt, json: true, maxTokens: 1500, task: "titles", meta: { topic, audience } });
  const parsed = titlesSchema.safeParse(extractJson(raw));
  if (!parsed.success) throw new HttpError(502, "The AI answer wasn't in the expected format. Please try again.", "ai_bad_format");
  return parsed.data.titles.slice(0, 10).map((t) => ({ title: clip(t.title, 90), subtitle: clip(t.subtitle, 140), format: clip(t.format, 20) }));
}
