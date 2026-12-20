import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pdfFileName, pdfSafe, renderEbookPdf } from "@/lib/pdf";
import type { Chapter, Ebook } from "@/db/schema";

const ebook = {
  id: "e1",
  userId: "u1",
  idea: "idea",
  kind: "guide",
  audience: "",
  tone: "friendly",
  language: "English",
  title: "The Balcony Garden Handbook",
  subtitle: "Grow food in small spaces, step by step",
  outline: [],
  status: "ready",
  theme: "forest",
  pageSize: "kdp6x9",
  length: "medium",
  authorName: "Sam Rivera",
  ctaTitle: "Want the planting calendar?",
  ctaText: "Grab the free printable.",
  ctaUrl: "https://example.com/calendar",
  createdAt: new Date(),
  updatedAt: new Date(),
} as Ebook;

const long = Array.from({ length: 40 }, (_, i) => `Paragraph ${i} with **bold** text and a “quote” — and emoji 🌱 that the font can't draw.`).join("\n\n");
const chapters = [
  { id: "c1", ebookId: "e1", position: 1, title: "Second", content: "## Heading\n\n- [ ] check\n\n> **Action step:** go", status: "done", updatedAt: new Date() },
  { id: "c0", ebookId: "e1", position: 0, title: "First", content: long, status: "done", updatedAt: new Date() },
  { id: "c2", ebookId: "e1", position: 2, title: "Empty", content: "", status: "pending", updatedAt: new Date() },
] as Chapter[];

function pdftotext(buf: Buffer): string | null {
  try {
    const f = path.join(os.tmpdir(), `pm-${Date.now()}.pdf`);
    fs.writeFileSync(f, buf);
    return execFileSync("pdftotext", ["-layout", f, "-"]).toString();
  } catch {
    return null; // poppler not installed; structural checks still run
  }
}

describe("PDF export", () => {
  it("produces a multi-page PDF with cover, contents, chapters and CTA", async () => {
    const pdf = await renderEbookPdf(ebook, chapters, { watermark: true });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const pages = (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
    expect(pages).toBeGreaterThanOrEqual(6); // cover + contents + long chapter (several pages) + short chapter + CTA
    const text = pdftotext(pdf);
    if (text) {
      expect(text).toContain("Balcony Garden");
      expect(text).toContain("Contents");
      expect(text.indexOf("First")).toBeLessThan(text.indexOf("Second"));
      expect(text).toContain("Made with Pagemint");
      expect(text).toContain("Want the planting calendar?");
      expect(text).not.toContain("Empty");
    }
    expect(pdf.toString("latin1")).toContain("/URI (https://example.com/calendar)");
  });
  it("leaves the credit line off paid exports", async () => {
    const text = pdftotext(await renderEbookPdf(ebook, chapters, { watermark: false }));
    if (text) expect(text).not.toContain("Made with Pagemint");
  });
  it("renders every theme and page size without throwing", async () => {
    for (const theme of ["mint", "mono", "ocean", "midnight", "coral", "plum", "forest", "blush"]) {
      for (const pageSize of ["letter", "a4", "kdp6x9"]) {
        const pdf = await renderEbookPdf({ ...ebook, theme, pageSize }, chapters.slice(0, 1), { watermark: false });
        expect(pdf.length).toBeGreaterThan(1000);
      }
    }
  });
  it("works without an author, subtitle or call to action", async () => {
    const bare = { ...ebook, authorName: "", subtitle: "", ctaTitle: "", ctaText: "", ctaUrl: "" } as Ebook;
    const pdf = await renderEbookPdf(bare, chapters, { watermark: true });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  });
  it("cleans text and file names", () => {
    expect(pdfSafe("Grow 🌱 now ✅")).toBe("Grow  now ");
    expect(pdfFileName("The Balcony Garden: Handbook!")).toBe("the-balcony-garden-handbook.pdf");
    expect(pdfFileName("!!!")).toBe("ebook.pdf");
  });
});
