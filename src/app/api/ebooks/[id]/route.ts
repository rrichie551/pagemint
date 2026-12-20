import { and, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { chapters, ebooks } from "@/db/schema";
import { assertSameOrigin, HttpError, json, parseBody, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { updateEbookSchema } from "@/lib/validation";
import { allowedTheme, loadOwnedEbook, publicEbook } from "@/lib/ebooks";
import { PLANS } from "@/lib/plans";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const { ebook, chapters: rows } = await loadOwnedEbook(user, id);
  return json({ ebook: publicEbook(ebook), chapters: rows, credits: user.credits, plan: user.plan });
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await params;
  const { ebook, chapters: existing } = await loadOwnedEbook(user, id);
  const patch = await parseBody(req, updateEbookSchema);
  const db = await getDb();

  if (patch.theme) {
    const t = allowedTheme(user, patch.theme);
    if (t !== patch.theme) throw new HttpError(403, "That theme is on paid plans. Upgrade to use it.", "theme_locked");
  }
  if (patch.outline && patch.outline.length > PLANS[user.plan].maxChapters) {
    throw new HttpError(403, `Your plan allows up to ${PLANS[user.plan].maxChapters} chapters per ebook.`, "too_many_chapters");
  }

  await db.transaction(async (tx) => {
    const { outline, ...fields } = patch;
    if (outline) {
      // Keep written chapters whose title didn't change; reset the ones that did.
      for (let i = 0; i < outline.length; i++) {
        const prev = existing.find((c) => c.position === i);
        if (!prev) {
          await tx.insert(chapters).values({ ebookId: ebook.id, position: i, title: outline[i].title });
        } else if (prev.title !== outline[i].title) {
          await tx.update(chapters).set({ title: outline[i].title, updatedAt: new Date() }).where(eq(chapters.id, prev.id));
        }
      }
      await tx.delete(chapters).where(and(eq(chapters.ebookId, ebook.id), gte(chapters.position, outline.length)));
    }
    await tx
      .update(ebooks)
      .set({ ...fields, ...(outline ? { outline } : {}), updatedAt: new Date() })
      .where(eq(ebooks.id, ebook.id));
  });
  const fresh = await loadOwnedEbook(user, id);
  return json({ ebook: publicEbook(fresh.ebook), chapters: fresh.chapters });
});

export const DELETE = route<Ctx>(async (req, { params }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await params;
  const { ebook } = await loadOwnedEbook(user, id);
  const db = await getDb();
  await db.delete(ebooks).where(eq(ebooks.id, ebook.id));
  return json({ ok: true });
});
