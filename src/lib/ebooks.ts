import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { chapters, ebooks, type Ebook, type User } from "@/db/schema";
import { HttpError } from "./http";
import { PLANS } from "./plans";
import { getTheme } from "./themes";

export async function loadOwnedEbook(user: User, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new HttpError(404, "Ebook not found.", "not_found");
  const db = await getDb();
  const [ebook] = await db.select().from(ebooks).where(and(eq(ebooks.id, id), eq(ebooks.userId, user.id))).limit(1);
  if (!ebook) throw new HttpError(404, "Ebook not found.", "not_found");
  const rows = await db.select().from(chapters).where(eq(chapters.ebookId, id)).orderBy(asc(chapters.position));
  return { ebook, chapters: rows };
}

export function allowedTheme(user: User, themeId: string) {
  const t = getTheme(themeId);
  return t.free || PLANS[user.plan].allThemes ? t.id : "mint";
}

export function publicEbook(ebook: Ebook) {
  const { userId: _u, ...rest } = ebook;
  void _u;
  return rest;
}
