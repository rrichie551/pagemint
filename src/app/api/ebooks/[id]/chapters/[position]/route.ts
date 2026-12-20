import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { chapters, ebooks } from "@/db/schema";
import { assertSameOrigin, HttpError, json, parseBody, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { loadOwnedEbook } from "@/lib/ebooks";
import { generateChapter } from "@/lib/ai/generate";
import { grantCredits, spendCredits } from "@/lib/credits";
import { CHAPTER_CREDIT_COST } from "@/lib/plans";
import { chapterContentSchema } from "@/lib/validation";
import type { LengthId } from "@/lib/ai/prompts";

export const maxDuration = 120;
type Ctx = { params: Promise<{ id: string; position: string }> };

async function finish(ebookId: string) {
  const db = await getDb();
  const rows = await db.select({ status: chapters.status }).from(chapters).where(eq(chapters.ebookId, ebookId));
  const status = rows.length && rows.every((r) => r.status === "done") ? "ready" : "writing";
  await db.update(ebooks).set({ status, updatedAt: new Date() }).where(eq(ebooks.id, ebookId));
  return status;
}

/** Writes (or rewrites) one chapter. Costs one credit, refunded if the AI fails. */
export const POST = route<Ctx>(async (req, { params }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id, position } = await params;
  const pos = Number(position);
  const { ebook, chapters: rows } = await loadOwnedEbook(user, id);
  const row = rows.find((c) => c.position === pos);
  if (!row || !Number.isInteger(pos)) throw new HttpError(404, "Chapter not found.", "not_found");

  const remaining = await spendCredits(user.id, CHAPTER_CREDIT_COST, "chapter", `${ebook.id}:${pos}`);
  let content: string;
  try {
    const outline = rows.map((c) => ebook.outline[c.position] ?? { title: c.title, summary: "", keyPoints: [] });
    outline[pos] = { ...(ebook.outline[pos] ?? { summary: "", keyPoints: [] }), title: row.title };
    content = await generateChapter({
      title: ebook.title,
      subtitle: ebook.subtitle,
      kind: ebook.kind,
      audience: ebook.audience,
      tone: ebook.tone,
      language: ebook.language,
      length: ebook.length as LengthId,
      outline,
      position: pos,
    });
  } catch (err) {
    await grantCredits(user.id, CHAPTER_CREDIT_COST, "refund_failed_chapter", `${ebook.id}:${pos}`);
    throw err;
  }
  const db = await getDb();
  const [saved] = await db
    .update(chapters)
    .set({ content, status: "done", updatedAt: new Date() })
    .where(and(eq(chapters.id, row.id), eq(chapters.ebookId, ebook.id)))
    .returning();
  const status = await finish(ebook.id);
  return json({ chapter: saved, credits: remaining, ebookStatus: status });
});

/** Saves your own edits to a chapter. Free. */
export const PATCH = route<Ctx>(async (req, { params }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id, position } = await params;
  const { ebook, chapters: rows } = await loadOwnedEbook(user, id);
  const row = rows.find((c) => c.position === Number(position));
  if (!row) throw new HttpError(404, "Chapter not found.", "not_found");
  const { content } = await parseBody(req, chapterContentSchema);
  const db = await getDb();
  const [saved] = await db
    .update(chapters)
    .set({ content, status: content.trim() ? "done" : "pending", updatedAt: new Date() })
    .where(eq(chapters.id, row.id))
    .returning();
  const status = await finish(ebook.id);
  return json({ chapter: saved, ebookStatus: status });
});
