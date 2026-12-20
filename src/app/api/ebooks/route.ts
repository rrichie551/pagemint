import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { chapters, ebooks } from "@/db/schema";
import { assertSameOrigin, HttpError, json, parseBody, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { createEbookSchema } from "@/lib/validation";
import { generateOutline } from "@/lib/ai/generate";
import { OUTLINES_PER_DAY, PLANS } from "@/lib/plans";
import { rateLimit } from "@/lib/rate-limit";
import { allowedTheme, publicEbook } from "@/lib/ebooks";

export const maxDuration = 60;

export const GET = route(async () => {
  const user = await requireUser();
  const db = await getDb();
  const rows = await db
    .select({
      id: ebooks.id,
      title: ebooks.title,
      subtitle: ebooks.subtitle,
      kind: ebooks.kind,
      status: ebooks.status,
      theme: ebooks.theme,
      updatedAt: ebooks.updatedAt,
      total: sql<number>`(select count(*)::int from chapters c where c.ebook_id = "ebooks"."id")`,
      done: sql<number>`(select count(*)::int from chapters c where c.ebook_id = "ebooks"."id" and c.status = 'done')`,
    })
    .from(ebooks)
    .where(eq(ebooks.userId, user.id))
    .orderBy(desc(ebooks.updatedAt));
  return json({ ebooks: rows });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const input = await parseBody(req, createEbookSchema);
  const max = PLANS[user.plan].maxChapters;
  if (input.chapterCount > max) {
    throw new HttpError(403, `Your plan allows up to ${max} chapters per ebook. Upgrade for longer books.`, "too_many_chapters");
  }
  rateLimit(`outline:${user.id}`, OUTLINES_PER_DAY, 24 * 60 * 60 * 1000);
  const outline = await generateOutline(input);
  const db = await getDb();
  const ebook = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(ebooks)
      .values({
        userId: user.id,
        idea: input.idea,
        kind: input.kind,
        audience: input.audience,
        tone: input.tone,
        language: input.language,
        length: input.length,
        pageSize: input.pageSize,
        theme: allowedTheme(user, input.theme),
        title: outline.title,
        subtitle: outline.subtitle,
        outline: outline.chapters,
        authorName: user.name,
        status: "outline",
      })
      .returning();
    await tx.insert(chapters).values(outline.chapters.map((c, i) => ({ ebookId: row.id, position: i, title: c.title })));
    return row;
  });
  return json({ ebook: publicEbook(ebook) }, 201);
});
