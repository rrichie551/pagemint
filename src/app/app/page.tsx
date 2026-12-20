import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { ebooks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { BookMockup } from "@/components/BookMockup";
import { KIND_LABELS } from "@/lib/ai/prompts";
import { PLANS } from "@/lib/plans";
import { appUrl } from "@/lib/config";
import { DeleteEbookButton } from "./DeleteEbookButton";
import { CopyButton } from "./CopyButton";

export const metadata = { title: "My ebooks" };

export default async function Dashboard() {
  const user = (await getCurrentUser())!;
  const db = await getDb();
  const rows = await db
    .select({
      id: ebooks.id,
      title: ebooks.title,
      subtitle: ebooks.subtitle,
      kind: ebooks.kind,
      theme: ebooks.theme,
      status: ebooks.status,
      total: sql<number>`(select count(*)::int from chapters c where c.ebook_id = "ebooks"."id")`,
      done: sql<number>`(select count(*)::int from chapters c where c.ebook_id = "ebooks"."id" and c.status = 'done')`,
    })
    .from(ebooks)
    .where(eq(ebooks.userId, user.id))
    .orderBy(desc(ebooks.updatedAt));
  const refLink = `${appUrl()}/?ref=${user.referralCode}`;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-3xl">My ebooks</h1>
          <p className="mt-1 text-ink-soft">
            {PLANS[user.plan].name} plan · {user.credits} credits left · 1 credit writes 1 chapter
          </p>
        </div>
        <Link href="/app/new" className="btn btn-primary w-full sm:w-auto">+ New ebook</Link>
      </div>

      {rows.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center p-10 text-center">
          <BookMockup title="Your First Ebook" subtitle="Starts with one sentence" className="w-32 text-[10px]" />
          <h2 className="mt-8 text-xl font-semibold">Let&apos;s make your first one</h2>
          <p className="mt-1 max-w-sm text-ink-soft">Describe your idea and you&apos;ll see a full outline in seconds. Planning is free.</p>
          <Link href="/app/new" className="btn btn-primary mt-6">Start my first ebook</Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="ebook-list">
          {rows.map((e) => (
            <li key={e.id} className="card flex gap-4 p-5">
              <BookMockup title={e.title} theme={e.theme} label={KIND_LABELS[e.kind]} className="w-20 shrink-0 text-[7px]" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/app/ebooks/${e.id}`} className="line-clamp-2 font-semibold hover:underline">{e.title}</Link>
                <p className="mt-1 text-xs text-ink-soft">{KIND_LABELS[e.kind]} · {e.done} of {e.total} chapters</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5" role="progressbar" aria-valuemin={0} aria-valuemax={e.total} aria-valuenow={e.done} aria-label="Chapters written">
                  <div className="h-full rounded-full bg-mint-500" style={{ width: `${e.total ? (e.done / e.total) * 100 : 0}%` }} />
                </div>
                <div className="mt-auto flex items-center gap-2 pt-3">
                  <Link href={`/app/ebooks/${e.id}`} className="btn btn-ghost px-4 py-2 text-xs">{e.status === "ready" ? "Open" : "Continue"}</Link>
                  <DeleteEbookButton id={e.id} title={e.title} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold">Give 3 credits, get 20</h2>
          <p className="mt-1 text-sm text-ink-soft">Friends who sign up with your link get 3 extra credits. When they upgrade, you get 20.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input readOnly value={refLink} className="input text-sm" aria-label="Your referral link" />
            <CopyButton text={refLink} />
          </div>
        </div>
        {user.plan === "free" && rows.some((r) => r.status === "ready") && (
          <div className="card flex flex-col justify-between gap-4 p-6">
            <div>
              <h2 className="font-semibold">Ready for the next one?</h2>
              <p className="mt-1 text-sm text-ink-soft">Starter gives you 60 credits a month, all 8 themes and PDFs without the Pagemint line, for $19 a month. Cancel any time.</p>
            </div>
            <Link href="/app/billing" className="text-sm font-medium text-mint-700 hover:underline">See plans →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
