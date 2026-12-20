import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { chapters, ebooks } from "@/db/schema";
import { assertSameOrigin, HttpError, json, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { loadOwnedEbook, publicEbook } from "@/lib/ebooks";
import { generateOutline } from "@/lib/ai/generate";
import { OUTLINES_PER_DAY } from "@/lib/plans";
import { rateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;
type Ctx = { params: Promise<{ id: string }> };

/** Plans a fresh outline. Only allowed before any chapter is written, so nobody loses paid work. */
export const POST = route<Ctx>(async (req, { params }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await params;
  const { ebook, chapters: rows } = await loadOwnedEbook(user, id);
  if (rows.some((c) => c.status === "done")) {
    throw new HttpError(409, "Some chapters are already written. Edit the outline instead of replanning it.", "already_written");
  }
  rateLimit(`outline:${user.id}`, OUTLINES_PER_DAY, 24 * 60 * 60 * 1000);
  const outline = await generateOutline({
    idea: ebook.idea,
    kind: ebook.kind,
    audience: ebook.audience,
    tone: ebook.tone,
    language: ebook.language,
    chapterCount: rows.length || 5,
  });
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.delete(chapters).where(eq(chapters.ebookId, ebook.id));
    await tx.insert(chapters).values(outline.chapters.map((c, i) => ({ ebookId: ebook.id, position: i, title: c.title })));
    await tx.update(ebooks).set({ title: outline.title, subtitle: outline.subtitle, outline: outline.chapters, updatedAt: new Date() }).where(eq(ebooks.id, ebook.id));
  });
  const fresh = await loadOwnedEbook(user, id);
  return json({ ebook: publicEbook(fresh.ebook), chapters: fresh.chapters });
});
