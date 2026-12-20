import { describe, expect, it } from "vitest";
import { toBlocks, toSafeHtml } from "@/lib/markdown";

const md = `Intro with **bold** and *italic*.

## Section

- one
- two

1. first
2. second

- [ ] task a
- [ ] task b

> **Action step:** do it today.

<script>alert(1)</script>

---`;

describe("markdown", () => {
  it("parses the block types the PDF uses", () => {
    const types = toBlocks(md).map((b) => b.type);
    expect(types).toEqual(["paragraph", "heading", "list", "list", "list", "callout", "paragraph", "hr"]);
    const checklist = toBlocks(md)[4];
    expect(checklist.type === "list" && checklist.items.every((i) => i.checkbox)).toBe(true);
  });
  it("keeps inline styles", () => {
    const p = toBlocks("A **b** _c_ `d`")[0];
    expect(p.type === "paragraph" && p.spans).toEqual([
      { text: "A " },
      { text: "b", bold: true },
      { text: " " },
      { text: "c", italic: true },
      { text: " " },
      { text: "d", code: true },
    ]);
  });
  it("never lets raw HTML through to the preview", () => {
    const html = toSafeHtml(md);
    expect(html).not.toContain("<script>");
    expect(html).not.toMatch(/<script/i);
    expect(toSafeHtml('[x](javascript:alert(1)) <img src=x onerror=alert(1)>')).not.toMatch(/<img|<a /);
  });
  it("renders checklists and callouts", () => {
    const html = toSafeHtml(md);
    expect(html).toContain('<ul class="checklist">');
    expect(html).toContain('<aside class="callout">');
    expect(html).toContain("<h3>Section</h3>");
  });
});
