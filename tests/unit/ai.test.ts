import { describe, expect, it } from "vitest";
import { extractJson } from "@/lib/ai/provider";
import { generateChapter, generateOutline, generateTitles, tidyChapter } from "@/lib/ai/generate";
import { chapterPrompt, outlinePrompt } from "@/lib/ai/prompts";

describe("extractJson", () => {
  it("reads plain, fenced and chatty JSON", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
    expect(extractJson('```json\n{"a":2}\n```')).toEqual({ a: 2 });
    expect(extractJson('Sure! Here it is: {"a":3} Hope that helps')).toEqual({ a: 3 });
  });
  it("throws a friendly error on junk", () => {
    expect(() => extractJson("no json here")).toThrow(/expected format/);
  });
});

describe("tidyChapter", () => {
  it("removes a repeated title, fences and HTML, and demotes H1s", () => {
    const out = tidyChapter("```markdown\n# Chapter 2: Getting Started\nText <b>x</b>\n# Big\n```", "Getting Started");
    expect(out).toBe("Text x\n## Big");
  });
});

describe("prompts", () => {
  it("asks for the exact chapter count and language", () => {
    const p = outlinePrompt({ idea: "x".repeat(20), kind: "lead_magnet", audience: "", tone: "friendly", language: "Spanish", chapterCount: 7 });
    expect(p.prompt).toContain("exactly 7");
    expect(p.prompt).toContain("Spanish");
    expect(p.system).toMatch(/never invent statistics/i);
  });
  it("adds exercises for workbooks", () => {
    const p = chapterPrompt({ title: "T", subtitle: "S", kind: "workbook", audience: "", tone: "bold", language: "English", length: "short", outline: [{ title: "A", summary: "s", keyPoints: ["k"] }], position: 0 });
    expect(p.prompt).toContain("### Exercise:");
    expect(p.prompt).toContain("About 450 words");
  });
});

describe("generation with the offline provider", () => {
  it("plans the requested number of chapters", async () => {
    const o = await generateOutline({ idea: "a beginner guide to sourdough baking at home", kind: "ebook", audience: "home bakers", tone: "friendly", language: "English", chapterCount: 12 });
    expect(o.chapters).toHaveLength(12);
    expect(o.title.length).toBeGreaterThan(3);
    expect(new Set(o.chapters.map((c) => c.title)).size).toBe(12);
  });
  it("writes a chapter and title ideas", async () => {
    const md = await generateChapter({ title: "T", subtitle: "S", kind: "checklist", audience: "", tone: "bold", language: "English", length: "short", outline: [{ title: "Packing", summary: "", keyPoints: [] }], position: 0 });
    expect(md).toContain("- [ ]");
    const titles = await generateTitles("meal prep", "nurses");
    expect(titles).toHaveLength(10);
  });
});
