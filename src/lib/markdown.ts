import { marked, type Token, type Tokens } from "marked";

export type Span = { text: string; bold?: boolean; italic?: boolean; code?: boolean };
export type Block =
  | { type: "heading"; depth: number; spans: Span[] }
  | { type: "paragraph"; spans: Span[] }
  | { type: "list"; ordered: boolean; start: number; items: { checkbox: boolean; spans: Span[] }[] }
  | { type: "callout"; paragraphs: Span[][] }
  | { type: "hr" };

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function inline(tokens: Token[] | undefined, style: Omit<Span, "text"> = {}): Span[] {
  const out: Span[] = [];
  for (const t of tokens ?? []) {
    switch (t.type) {
      case "strong":
        out.push(...inline((t as Tokens.Strong).tokens, { ...style, bold: true }));
        break;
      case "em":
        out.push(...inline((t as Tokens.Em).tokens, { ...style, italic: true }));
        break;
      case "codespan":
        out.push({ ...style, code: true, text: decode((t as Tokens.Codespan).text) });
        break;
      case "link":
        out.push(...inline((t as Tokens.Link).tokens, style));
        break;
      case "br":
        out.push({ ...style, text: "\n" });
        break;
      case "text": {
        const tt = t as Tokens.Text;
        if (tt.tokens?.length) out.push(...inline(tt.tokens, style));
        else out.push({ ...style, text: decode(tt.text) });
        break;
      }
      default:
        if ("text" in t && typeof t.text === "string") out.push({ ...style, text: decode(t.text) });
    }
  }
  // merge neighbours with identical style
  return out.reduce<Span[]>((acc, s) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.bold === s.bold && prev.italic === s.italic && prev.code === s.code) prev.text += s.text;
    else acc.push({ ...s });
    return acc;
  }, []);
}

function blockSpans(tokens: Token[] | undefined): Span[] {
  const spans: Span[] = [];
  for (const t of tokens ?? []) {
    if (t.type === "paragraph" || t.type === "text") {
      if (spans.length) spans.push({ text: " " });
      spans.push(...inline((t as Tokens.Paragraph).tokens ?? [{ type: "text", raw: t.raw, text: (t as Tokens.Text).text } as Token]));
    }
  }
  return spans;
}

export function toBlocks(md: string): Block[] {
  const blocks: Block[] = [];
  for (const t of marked.lexer(md, { gfm: true })) {
    switch (t.type) {
      case "heading": {
        const h = t as Tokens.Heading;
        blocks.push({ type: "heading", depth: Math.max(2, Math.min(h.depth, 4)), spans: inline(h.tokens) });
        break;
      }
      case "paragraph":
        blocks.push({ type: "paragraph", spans: inline((t as Tokens.Paragraph).tokens) });
        break;
      case "list": {
        const l = t as Tokens.List;
        blocks.push({
          type: "list",
          ordered: l.ordered,
          start: typeof l.start === "number" ? l.start : 1,
          items: l.items.map((it) => ({ checkbox: !!it.task, spans: blockSpans(it.tokens) })),
        });
        break;
      }
      case "blockquote": {
        const q = t as Tokens.Blockquote;
        const paragraphs = q.tokens.filter((x) => x.type === "paragraph").map((x) => inline((x as Tokens.Paragraph).tokens));
        if (paragraphs.length) blocks.push({ type: "callout", paragraphs });
        break;
      }
      case "hr":
        blocks.push({ type: "hr" });
        break;
      case "code":
        blocks.push({ type: "paragraph", spans: [{ text: (t as Tokens.Code).text, code: true }] });
        break;
      case "table": {
        const tb = t as Tokens.Table;
        const rows = [tb.header, ...tb.rows].map((r) => r.map((c) => c.text).join(" | "));
        blocks.push({ type: "list", ordered: false, start: 1, items: rows.map((r) => ({ checkbox: false, spans: [{ text: decode(r) }] })) });
        break;
      }
      case "html":
        if (t.text.trim()) blocks.push({ type: "paragraph", spans: [{ text: t.text.replace(/<[^>]+>/g, "").trim() }] });
        break;
      default:
        break;
    }
  }
  return blocks.filter((b) => b.type === "hr" || b.type === "list" || b.type === "callout" || b.spans.some((s) => s.text.trim()));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function spansHtml(spans: Span[]) {
  return spans
    .map((s) => {
      let h = esc(s.text).replace(/\n/g, "<br>");
      if (s.code) h = `<code>${h}</code>`;
      if (s.italic) h = `<em>${h}</em>`;
      if (s.bold) h = `<strong>${h}</strong>`;
      return h;
    })
    .join("");
}

/** Safe HTML for the in-app preview. Built from our own block model, so raw HTML never passes through. */
export function toSafeHtml(md: string): string {
  return toBlocks(md)
    .map((b) => {
      switch (b.type) {
        case "heading":
          return `<h${b.depth + 1}>${spansHtml(b.spans)}</h${b.depth + 1}>`;
        case "paragraph":
          return `<p>${spansHtml(b.spans)}</p>`;
        case "list": {
          const tag = b.ordered ? "ol" : "ul";
          const cls = b.items.every((i) => i.checkbox) ? ' class="checklist"' : "";
          const start = b.ordered && b.start !== 1 ? ` start="${b.start}"` : "";
          return `<${tag}${cls}${start}>${b.items.map((i) => `<li>${i.checkbox ? '<span class="box" aria-hidden="true"></span>' : ""}${spansHtml(i.spans)}</li>`).join("")}</${tag}>`;
        }
        case "callout":
          return `<aside class="callout">${b.paragraphs.map((p) => `<p>${spansHtml(p)}</p>`).join("")}</aside>`;
        case "hr":
          return "<hr>";
      }
    })
    .join("\n");
}

export function plainText(spans: Span[]) {
  return spans.map((s) => s.text).join("");
}
