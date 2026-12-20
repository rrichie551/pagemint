import path from "node:path";
import fs from "node:fs";
import PDFDocument from "pdfkit";
import type { Chapter, Ebook } from "@/db/schema";
import { toBlocks, plainText, type Block, type Span } from "./markdown";
import { getTheme, PAGE_SIZES, type PageSizeId, type Theme } from "./themes";
import { KIND_LABELS } from "./ai/prompts";
import { APP_NAME, appUrl } from "./config";

type Doc = PDFKit.PDFDocument;

function fontDir() {
  const candidates = [path.join(process.cwd(), "assets", "fonts"), path.join(__dirname, "../../assets/fonts")];
  return candidates.find((p) => fs.existsSync(path.join(p, "inter-latin-400-normal.woff"))) ?? candidates[0];
}

const F = { body: "body", bold: "bold", semi: "semi", italic: "italic", display: "display", displaySemi: "displaySemi" };

function registerFonts(doc: Doc) {
  const dir = fontDir();
  doc.registerFont(F.body, path.join(dir, "inter-latin-400-normal.woff"));
  doc.registerFont(F.semi, path.join(dir, "inter-latin-600-normal.woff"));
  doc.registerFont(F.bold, path.join(dir, "inter-latin-700-normal.woff"));
  doc.registerFont(F.italic, path.join(dir, "inter-latin-400-italic.woff"));
  doc.registerFont(F.display, path.join(dir, "fraunces-latin-700-normal.woff"));
  doc.registerFont(F.displaySemi, path.join(dir, "fraunces-latin-600-normal.woff"));
}

/** The bundled fonts cover Latin script; drop emoji and symbols they can't draw. */
export function pdfSafe(s: string): string {
  return s
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\u200d\ufe0f]/g, "")
    .replace(/[\u2610\u2611\u2612]/g, "");
}

type Ctx = { doc: Doc; theme: Theme; body: number; left: number; width: number };

function bottom(doc: Doc) {
  return doc.page.height - doc.page.margins.bottom;
}

function ensureSpace(ctx: Ctx, needed: number) {
  if (ctx.doc.y + needed > bottom(ctx.doc)) ctx.doc.addPage();
}

function spanFont(s: Span) {
  if (s.bold) return F.bold;
  if (s.italic) return F.italic;
  return F.body;
}

function writeSpans(ctx: Ctx, spans: Span[], opts: { x: number; width: number; size: number; color: string; lineGap?: number; align?: "left" | "justify" }) {
  const { doc } = ctx;
  const parts = spans.map((s) => ({ ...s, text: pdfSafe(s.text) })).filter((s) => s.text.length);
  if (!parts.length) return;
  parts.forEach((s, i) => {
    doc
      .font(spanFont(s))
      .fontSize(s.code ? opts.size * 0.95 : opts.size)
      .fillColor(s.code ? ctx.theme.accent : opts.color);
    const o = { width: opts.width, lineGap: opts.lineGap ?? opts.size * 0.45, continued: i < parts.length - 1, align: opts.align ?? "left" };
    if (i === 0) doc.text(s.text, opts.x, doc.y, o);
    else doc.text(s.text, o);
  });
}

function renderBlock(ctx: Ctx, b: Block) {
  const { doc, theme, body, left, width } = ctx;
  switch (b.type) {
    case "heading": {
      const size = b.depth === 2 ? body * 1.45 : body * 1.15;
      ensureSpace(ctx, size * 4);
      doc.moveDown(b.depth === 2 ? 0.9 : 0.6);
      doc.font(b.depth === 2 ? F.displaySemi : F.semi).fontSize(size).fillColor(theme.ink);
      doc.text(pdfSafe(plainText(b.spans)), left, doc.y, { width, lineGap: 2 });
      doc.moveDown(0.35);
      break;
    }
    case "paragraph":
      ensureSpace(ctx, body * 3);
      writeSpans(ctx, b.spans, { x: left, width, size: body, color: theme.ink });
      doc.moveDown(0.75);
      break;
    case "list": {
      const indent = body * 1.7;
      b.items.forEach((item, i) => {
        ensureSpace(ctx, body * 2.6);
        const y = doc.y;
        if (item.checkbox) {
          const box = body * 0.85;
          doc.lineWidth(1).roundedRect(left + 2, y + body * 0.2, box, box, 1.5).stroke(theme.accent);
        } else {
          const marker = b.ordered ? `${b.start + i}.` : "•";
          doc.font(b.ordered ? F.semi : F.bold).fontSize(body).fillColor(theme.accent).text(marker, left, y, { width: indent - 4, lineBreak: false });
        }
        doc.y = y;
        writeSpans(ctx, item.spans, { x: left + indent, width: width - indent, size: body, color: theme.ink, lineGap: body * 0.35 });
        doc.moveDown(0.4);
      });
      doc.moveDown(0.4);
      break;
    }
    case "callout": {
      const pad = body * 1.1;
      const innerW = width - pad * 2 - 4;
      doc.font(F.body).fontSize(body);
      const textH = b.paragraphs.reduce((h, p) => h + doc.heightOfString(pdfSafe(plainText(p)), { width: innerW, lineGap: body * 0.4 }) + body * 0.5, 0);
      const boxH = textH + pad * 2 - body * 0.5;
      const fits = boxH < bottom(doc) - doc.page.margins.top;
      if (fits) ensureSpace(ctx, boxH + body);
      doc.moveDown(0.3);
      const top = doc.y;
      if (fits) {
        doc.save().roundedRect(left, top, width, boxH, 6).fill(theme.tint).restore();
        doc.save().rect(left, top, 4, boxH).fill(theme.accent).restore();
      }
      doc.y = top + pad;
      b.paragraphs.forEach((p) => {
        writeSpans(ctx, p, { x: left + pad + 4, width: innerW, size: body, color: theme.ink, lineGap: body * 0.4 });
        doc.moveDown(0.5);
      });
      doc.y = fits ? top + boxH : doc.y;
      doc.moveDown(1);
      break;
    }
    case "hr":
      ensureSpace(ctx, body * 2);
      doc.moveDown(0.5);
      doc.moveTo(left + width * 0.35, doc.y).lineTo(left + width * 0.65, doc.y).lineWidth(1).stroke(theme.accent);
      doc.moveDown(1);
      break;
  }
}

function fitFontSize(doc: Doc, text: string, font: string, start: number, min: number, width: number, maxHeight: number) {
  let size = start;
  doc.font(font);
  while (size > min) {
    doc.fontSize(size);
    if (doc.heightOfString(text, { width, lineGap: size * 0.05 }) <= maxHeight) break;
    size -= 2;
  }
  return size;
}

function drawCover(doc: Doc, ebook: Ebook, theme: Theme, scale: number) {
  const { width: W, height: H } = doc.page;
  doc.save().rect(0, 0, W, H).fill(theme.coverBg).restore();
  // Decorative shapes in the accent colour.
  doc.save().fillOpacity(0.22).circle(W * 0.92, H * 0.08, W * 0.42).fill(theme.accent).restore();
  doc.save().fillOpacity(0.12).circle(W * 0.05, H * 0.97, W * 0.33).fill(theme.accent).restore();
  doc.save().rect(W * 0.1, H * 0.3, W * 0.12, 5 * scale).fill(theme.accent).restore();

  const left = W * 0.1;
  const width = W * 0.8;
  doc.font(F.semi).fontSize(10 * scale).fillColor(theme.coverText).fillOpacity(0.85);
  doc.text(KIND_LABELS[ebook.kind].toUpperCase(), left, H * 0.3 - 26 * scale, { width, characterSpacing: 2.5 });
  doc.fillOpacity(1);

  const title = pdfSafe(ebook.title || "Untitled");
  const tSize = fitFontSize(doc, title, F.display, 46 * scale, 22 * scale, width, H * 0.34);
  doc.font(F.display).fontSize(tSize).fillColor(theme.coverText).text(title, left, H * 0.3 + 22 * scale, { width, lineGap: tSize * 0.05 });
  if (ebook.subtitle) {
    doc.moveDown(0.6);
    doc.font(F.body).fontSize(14 * scale).fillColor(theme.coverText).fillOpacity(0.9).text(pdfSafe(ebook.subtitle), left, doc.y, { width: width * 0.92, lineGap: 4 });
    doc.fillOpacity(1);
  }
  if (ebook.authorName) {
    doc.font(F.semi).fontSize(13 * scale).fillColor(theme.coverText).text(pdfSafe(ebook.authorName), left, H * 0.86, { width });
  }
}

function drawCtaPage(doc: Doc, ebook: Ebook, theme: Theme, ctx: Ctx) {
  doc.addPage();
  const { width: W } = doc.page;
  const top = doc.page.margins.top + 40;
  doc.save().roundedRect(ctx.left, top, ctx.width, 4, 2).fill(theme.accent).restore();
  doc.y = top + 30;
  doc.font(F.display).fontSize(ctx.body * 2.2).fillColor(theme.ink).text(pdfSafe(ebook.ctaTitle), ctx.left, doc.y, { width: ctx.width });
  doc.moveDown(0.6);
  if (ebook.ctaText) {
    doc.font(F.body).fontSize(ctx.body * 1.15).fillColor(theme.ink).text(pdfSafe(ebook.ctaText), ctx.left, doc.y, { width: ctx.width, lineGap: 5 });
    doc.moveDown(1.2);
  }
  if (ebook.ctaUrl) {
    const label = ebook.ctaUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
    doc.font(F.semi).fontSize(ctx.body * 1.1);
    const bw = Math.min(doc.widthOfString(label) + 48, ctx.width);
    const bh = ctx.body * 3;
    const y = doc.y;
    doc.save().roundedRect(ctx.left, y, bw, bh, bh / 2).fill(theme.accent).restore();
    doc.fillColor("#ffffff").text(label, ctx.left, y + bh / 2 - ctx.body * 0.65, { width: bw, align: "center", lineBreak: false });
    doc.link(ctx.left, y, bw, bh, ebook.ctaUrl);
    doc.y = y + bh + 10;
  }
  void W;
}

export type PdfOptions = { watermark: boolean; compress?: boolean };

export async function renderEbookPdf(ebook: Ebook, chapterRows: Chapter[], opts: PdfOptions): Promise<Buffer> {
  const theme = getTheme(ebook.theme);
  const sizeId = (ebook.pageSize in PAGE_SIZES ? ebook.pageSize : "letter") as PageSizeId;
  const [W] = PAGE_SIZES[sizeId].size;
  const scale = W / 612;
  const margin = sizeId === "kdp6x9" ? 54 : 72;
  const doc = new PDFDocument({
    size: PAGE_SIZES[sizeId].size,
    margins: { top: margin, bottom: margin, left: margin, right: margin },
    bufferPages: true,
    autoFirstPage: false,
    compress: opts.compress ?? true,
    // pdfkit can't serialise undefined values, so only include fields that are set.
    info: Object.fromEntries(
      Object.entries({ Title: ebook.title || "Untitled", Author: ebook.authorName, Creator: APP_NAME, Subject: ebook.subtitle }).filter(([, v]) => v),
    ) as PDFKit.DocumentInfo,
    lang: "en",
  });
  registerFonts(doc);
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const body = sizeId === "kdp6x9" ? 10 : 11;
  const ctx: Ctx = { doc, theme, body, left: margin, width: PAGE_SIZES[sizeId].size[0] - margin * 2 };

  doc.addPage({ margin: 0 });
  drawCover(doc, ebook, theme, scale);

  const ordered = [...chapterRows].sort((a, b) => a.position - b.position).filter((c) => c.content.trim());
  doc.addPage(); // table of contents, filled in once page numbers are known
  const tocPage = doc.bufferedPageRange().count - 1;

  const starts: number[] = [];
  ordered.forEach((ch, i) => {
    doc.addPage();
    starts.push(doc.bufferedPageRange().count);
    doc.y = doc.page.margins.top + 30 * scale;
    doc.font(F.semi).fontSize(body * 0.85).fillColor(theme.accent).text(`CHAPTER ${i + 1}`, ctx.left, doc.y, { width: ctx.width, characterSpacing: 2 });
    doc.moveDown(0.4);
    doc.font(F.display).fontSize(body * 2.4).fillColor(theme.ink).text(pdfSafe(ch.title), ctx.left, doc.y, { width: ctx.width, lineGap: 2 });
    doc.moveDown(0.5);
    doc.save().rect(ctx.left, doc.y, 40, 3).fill(theme.accent).restore();
    doc.moveDown(1.6);
    for (const b of toBlocks(ch.content)) renderBlock(ctx, b);
  });

  if (ebook.ctaTitle.trim()) drawCtaPage(doc, ebook, theme, ctx);

  // Table of contents
  doc.switchToPage(tocPage);
  doc.y = doc.page.margins.top + 30 * scale;
  doc.font(F.display).fontSize(body * 2.2).fillColor(theme.ink).text("Contents", ctx.left, doc.y, { width: ctx.width });
  doc.moveDown(1);
  const tocSize = ordered.length > 14 ? body * 0.95 : body * 1.1;
  ordered.forEach((ch, i) => {
    const y = doc.y;
    const label = `${i + 1}.  ${pdfSafe(ch.title)}`;
    const numW = 30;
    doc.font(F.body).fontSize(tocSize).fillColor(theme.ink).text(label, ctx.left, y, { width: ctx.width - numW - 10, lineGap: 2 });
    const after = doc.y;
    doc.font(F.semi).fillColor(theme.accent).text(String(starts[i]), ctx.left + ctx.width - numW, y, { width: numW, align: "right", lineBreak: false });
    doc.y = after + tocSize * 0.55;
  });

  // Footers: page numbers and, on the free plan, a small credit line.
  const range = doc.bufferedPageRange();
  const host = (() => {
    try {
      return new URL(appUrl()).host;
    } catch {
      return "pagemint.app";
    }
  })();
  for (let i = 1; i < range.count; i++) {
    doc.switchToPage(i);
    const savedBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const y = doc.page.height - margin * 0.6;
    doc.font(F.body).fontSize(body * 0.8).fillColor("#6b7280").text(String(i + 1), ctx.left, y, { width: ctx.width, align: "center", lineBreak: false });
    if (opts.watermark) {
      doc.font(F.body).fontSize(body * 0.7).fillColor("#9ca3af").text(`Made with ${APP_NAME} · ${host}`, ctx.left, y - body * 1.3, { width: ctx.width, align: "center", lineBreak: false });
    }
    doc.page.margins.bottom = savedBottom;
  }

  doc.end();
  return done;
}

export function pdfFileName(title: string) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "ebook";
  return `${base}.pdf`;
}
