import type { EbookKind, OutlineChapter } from "@/db/schema";

export const KIND_LABELS: Record<EbookKind, string> = {
  lead_magnet: "Lead magnet",
  ebook: "Ebook",
  guide: "How-to guide",
  workbook: "Workbook",
  checklist: "Checklist & cheat sheet",
};

export const LENGTH_WORDS = { short: 450, medium: 850, long: 1400 } as const;
export type LengthId = keyof typeof LENGTH_WORDS;

export const TONES = ["friendly", "professional", "bold", "playful", "academic", "inspirational"] as const;

const SYSTEM_BASE = `You are a senior non-fiction editor and ghostwriter. You write practical, specific, original content
that a reader can act on right away. You avoid filler, cliches ("in today's fast-paced world", "unlock", "delve"),
and vague claims. You never invent statistics, studies, quotes, testimonials or named sources. When a number would help,
you give a worked example the reader can follow instead.`;

export type OutlineInput = {
  idea: string;
  kind: EbookKind;
  audience: string;
  tone: string;
  language: string;
  chapterCount: number;
};

export function outlinePrompt(input: OutlineInput) {
  return {
    system: SYSTEM_BASE,
    prompt: `Plan a ${KIND_LABELS[input.kind].toLowerCase()} based on this idea:
"""${input.idea}"""

Audience: ${input.audience || "infer the most likely audience from the idea"}
Tone: ${input.tone}
Language: write every field in ${input.language}
Number of chapters: exactly ${input.chapterCount}

Return only JSON with this shape:
{
  "title": "a specific, benefit-driven title, at most 70 characters",
  "subtitle": "a subtitle that promises a concrete outcome, at most 120 characters",
  "chapters": [
    { "title": "chapter title", "summary": "one or two sentences on what the chapter covers", "keyPoints": ["3 to 5 short points"] }
  ]
}
The chapters must build on each other in a logical order, from the reader's first problem to a clear result.${
      input.kind === "lead_magnet"
        ? " This is a free lead magnet, so make it quick to read and end with a natural next step."
        : ""
    }`,
  };
}

export type ChapterInput = {
  title: string;
  subtitle: string;
  kind: EbookKind;
  audience: string;
  tone: string;
  language: string;
  length: LengthId;
  outline: OutlineChapter[];
  position: number; // zero-based
};

export function chapterPrompt(input: ChapterInput) {
  const ch = input.outline[input.position];
  const words = LENGTH_WORDS[input.length];
  const toc = input.outline.map((c, i) => `${i + 1}. ${c.title}`).join("\n");
  const kindRules: Record<EbookKind, string> = {
    lead_magnet: "Keep it skimmable. End the chapter with one short sentence that leads into the next chapter.",
    ebook: "Use short stories or worked examples to make points concrete.",
    guide: "Use numbered steps wherever the reader has to do something in order.",
    workbook:
      'Include at least two exercises. Format each exercise as a "### Exercise:" heading, a short instruction, and 3 to 5 lines that start with "- [ ] " for the reader to complete.',
    checklist: 'Make most of the chapter a checklist, with each item on a line that starts with "- [ ] " and a short reason after it.',
  };
  return {
    system: SYSTEM_BASE,
    prompt: `You are writing "${input.title}" (${input.subtitle}).
Format: ${KIND_LABELS[input.kind]}. Audience: ${input.audience || "general readers interested in the topic"}. Tone: ${input.tone}. Language: ${input.language}.

Table of contents:
${toc}

Write chapter ${input.position + 1}: "${ch.title}".
It should cover: ${ch.summary}
Key points: ${ch.keyPoints.join("; ")}

Rules:
- About ${words} words of Markdown.
- Do not repeat the chapter title or write a top-level heading. Start with a short opening paragraph.
- Use "## " for 2 to 4 section headings and "### " only for small subsections.
- Use bullet or numbered lists where they help, and **bold** for key terms.
- Include exactly one callout written as a blockquote that starts with "> **Action step:** " followed by one concrete thing to do today.
- ${kindRules[input.kind]}
- No conclusion headed "Conclusion". No images, tables, links or HTML.
Return only the chapter Markdown.`,
  };
}

export function titlesPrompt(topic: string, audience: string) {
  return {
    system: SYSTEM_BASE,
    prompt: `Suggest 10 ebook or lead magnet titles for this topic: """${topic}"""
Audience: ${audience || "infer it"}.
Mix formats: how-to guides, checklists, numbered lists, workbooks, myth-busters. Each title at most 70 characters,
with a subtitle at most 110 characters that promises a concrete outcome.
Return only JSON: { "titles": [ { "title": "...", "subtitle": "...", "format": "Guide | Checklist | Workbook | Ebook | Cheat sheet" } ] }`,
  };
}
