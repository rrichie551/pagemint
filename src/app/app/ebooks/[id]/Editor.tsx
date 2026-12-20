"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { api, ApiError } from "@/components/api";
import { BookMockup } from "@/components/BookMockup";
import { toSafeHtml } from "@/lib/markdown";
import { THEMES } from "@/lib/themes";

type OutlineChapter = { title: string; summary: string; keyPoints: string[] };
type Ebook = {
  id: string;
  title: string;
  subtitle: string;
  kind: string;
  status: string;
  theme: string;
  pageSize: string;
  authorName: string;
  ctaTitle: string;
  ctaText: string;
  ctaUrl: string;
  outline: OutlineChapter[];
};
type Chapter = { id: string; position: number; title: string; content: string; status: "pending" | "done" };
type Plan = { id: string; name: string; maxChapters: number; watermark: boolean; allThemes: boolean };

const TABS = [
  { id: "outline", label: "1. Outline" },
  { id: "write", label: "2. Write" },
  { id: "design", label: "3. Design & download" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const KIND_LABEL: Record<string, string> = { lead_magnet: "Lead magnet", ebook: "Ebook", guide: "How-to guide", workbook: "Workbook", checklist: "Checklist" };

export function Editor({ initialEbook, initialChapters, initialCredits, plan }: { initialEbook: Ebook; initialChapters: Chapter[]; initialCredits: number; plan: Plan }) {
  const router = useRouter();
  const [ebook, setEbook] = useState(initialEbook);
  const [chapters, setChapters] = useState(initialChapters);
  const [credits, setCredits] = useState(initialCredits);
  const anyWritten = chapters.some((c) => c.status === "done");
  const [tab, setTab] = useState<Tab>(anyWritten ? "write" : "outline");
  const [outline, setOutline] = useState<OutlineChapter[]>(initialEbook.outline);
  const [meta, setMeta] = useState({ title: initialEbook.title, subtitle: initialEbook.subtitle });
  const [design, setDesign] = useState({ theme: initialEbook.theme, pageSize: initialEbook.pageSize, authorName: initialEbook.authorName, ctaTitle: initialEbook.ctaTitle, ctaText: initialEbook.ctaText, ctaUrl: initialEbook.ctaUrl });
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [writing, setWriting] = useState<number | null>(null);
  const [batch, setBatch] = useState(false);
  const cancelRef = useRef(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [outOfCredits, setOutOfCredits] = useState(false);

  const done = chapters.filter((c) => c.status === "done").length;
  const pending = chapters.filter((c) => c.status !== "done");
  const outlineDirty = useMemo(() => JSON.stringify(outline) !== JSON.stringify(ebook.outline) || meta.title !== ebook.title || meta.subtitle !== ebook.subtitle, [outline, ebook, meta]);

  function flash(kind: "ok" | "error", text: string) {
    setNotice({ kind, text });
    if (kind === "ok") setTimeout(() => setNotice((n) => (n?.text === text ? null : n)), 3000);
  }

  function handleError(err: unknown) {
    if (err instanceof ApiError && err.code === "out_of_credits") {
      setOutOfCredits(true);
      return;
    }
    flash("error", (err as Error).message);
  }

  async function saveOutline() {
    setSaving("outline");
    try {
      const res = await api<{ ebook: Ebook; chapters: Chapter[] }>(`/api/ebooks/${ebook.id}`, { method: "PATCH", body: { title: meta.title, subtitle: meta.subtitle, outline } });
      setEbook(res.ebook);
      setChapters(res.chapters);
      setOutline(res.ebook.outline);
      flash("ok", "Outline saved.");
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setSaving(null);
    }
  }

  async function replan() {
    if (!confirm("Plan a brand new outline? Your current outline will be replaced.")) return;
    setSaving("replan");
    try {
      const res = await api<{ ebook: Ebook; chapters: Chapter[] }>(`/api/ebooks/${ebook.id}/outline`, { method: "POST" });
      setEbook(res.ebook);
      setChapters(res.chapters);
      setOutline(res.ebook.outline);
      setMeta({ title: res.ebook.title, subtitle: res.ebook.subtitle });
      flash("ok", "Here's a fresh outline.");
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(null);
    }
  }

  async function writeOne(position: number): Promise<boolean> {
    setWriting(position);
    try {
      const res = await api<{ chapter: Chapter; credits: number; ebookStatus: string }>(`/api/ebooks/${ebook.id}/chapters/${position}`, { method: "POST" });
      setChapters((cs) => cs.map((c) => (c.position === position ? res.chapter : c)));
      setCredits(res.credits);
      setEbook((e) => ({ ...e, status: res.ebookStatus }));
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setWriting(null);
    }
  }

  async function writeAll() {
    if (outlineDirty && !(await saveOutline())) return;
    setTab("write");
    setBatch(true);
    cancelRef.current = false;
    const todo = chapters.filter((c) => c.status !== "done").map((c) => c.position);
    for (const p of todo) {
      if (cancelRef.current) break;
      const ok = await writeOne(p);
      if (!ok) break;
    }
    setBatch(false);
    router.refresh();
  }

  async function saveChapter(position: number) {
    setSaving(`ch${position}`);
    try {
      const res = await api<{ chapter: Chapter; ebookStatus: string }>(`/api/ebooks/${ebook.id}/chapters/${position}`, { method: "PATCH", body: { content: draft } });
      setChapters((cs) => cs.map((c) => (c.position === position ? res.chapter : c)));
      setEbook((e) => ({ ...e, status: res.ebookStatus }));
      setEditing(null);
      flash("ok", "Chapter saved.");
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(null);
    }
  }

  async function saveDesign() {
    setSaving("design");
    try {
      const res = await api<{ ebook: Ebook }>(`/api/ebooks/${ebook.id}`, { method: "PATCH", body: design });
      setEbook(res.ebook);
      flash("ok", "Design saved.");
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setSaving(null);
    }
  }

  const designDirty = JSON.stringify(design) !== JSON.stringify({ theme: ebook.theme, pageSize: ebook.pageSize, authorName: ebook.authorName, ctaTitle: ebook.ctaTitle, ctaText: ebook.ctaText, ctaUrl: ebook.ctaUrl });

  function moveChapter(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= outline.length) return;
    const next = [...outline];
    [next[i], next[j]] = [next[j], next[i]];
    setOutline(next);
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link href="/app" className="text-sm text-ink-soft hover:text-ink">← My ebooks</Link>
          <h1 className="mt-1 break-words display text-2xl sm:text-3xl" data-testid="ebook-title">{ebook.title}</h1>
          <p className="mt-1 text-ink-soft">{ebook.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-sm">
          <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-black/10">{done}/{chapters.length} written</span>
          <span className="rounded-full bg-mint-50 px-3 py-1.5 font-semibold text-mint-800 ring-1 ring-mint-200" data-testid="editor-credits">{credits} credits</span>
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 mt-6 border-b border-black/5 bg-cream/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex gap-1 overflow-x-auto py-2" role="tablist" aria-label="Ebook steps">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${tab === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-black/5"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <p role={notice.kind === "error" ? "alert" : "status"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${notice.kind === "error" ? "bg-red-50 text-red-700" : "bg-mint-50 text-mint-900"}`}>
          {notice.text}
        </p>
      )}

      {tab === "outline" && (
        <section className="mt-6 space-y-5" aria-label="Outline">
          <div className="card space-y-4 p-5 sm:p-6">
            <div>
              <label className="label" htmlFor="title">Title</label>
              <input id="title" className="input font-display text-lg font-semibold" value={meta.title} maxLength={120} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="subtitle">Subtitle</label>
              <input id="subtitle" className="input" value={meta.subtitle} maxLength={200} onChange={(e) => setMeta({ ...meta, subtitle: e.target.value })} />
            </div>
          </div>
          <ol className="space-y-3">
            {outline.map((c, i) => (
              <li key={i} className="card p-4 sm:p-5" data-testid="outline-chapter">
                <div className="flex items-start gap-3">
                  <span className="mt-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint-100 text-sm font-bold text-mint-800">{i + 1}</span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <label className="sr-only" htmlFor={`ch-title-${i}`}>Chapter {i + 1} title</label>
                    <input id={`ch-title-${i}`} className="input font-semibold" value={c.title} maxLength={120} onChange={(e) => setOutline(outline.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                    <label className="sr-only" htmlFor={`ch-sum-${i}`}>Chapter {i + 1} summary</label>
                    <textarea id={`ch-sum-${i}`} className="input min-h-20 text-sm" value={c.summary} maxLength={400} onChange={(e) => setOutline(outline.map((x, j) => (j === i ? { ...x, summary: e.target.value } : x)))} />
                    {chapters.find((x) => x.position === i)?.status === "done" && <p className="text-xs font-medium text-mint-700">Written</p>}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap justify-end gap-1 text-xs">
                  <button type="button" className="rounded-full px-3 py-2 hover:bg-black/5 disabled:opacity-40" disabled={i === 0} onClick={() => moveChapter(i, -1)} aria-label={`Move chapter ${i + 1} up`}>↑ Up</button>
                  <button type="button" className="rounded-full px-3 py-2 hover:bg-black/5 disabled:opacity-40" disabled={i === outline.length - 1} onClick={() => moveChapter(i, 1)} aria-label={`Move chapter ${i + 1} down`}>↓ Down</button>
                  <button type="button" className="rounded-full px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-40" disabled={outline.length <= 1} onClick={() => setOutline(outline.filter((_, j) => j !== i))}>Remove</button>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={outline.length >= plan.maxChapters}
              onClick={() => setOutline([...outline, { title: "New chapter", summary: "", keyPoints: [] }])}
            >
              + Add chapter
            </button>
            {!anyWritten && (
              <button type="button" className="btn btn-ghost" onClick={replan} disabled={!!saving}>
                {saving === "replan" ? "Replanning…" : "Plan a different outline"}
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={saveOutline} disabled={!outlineDirty || !!saving}>
              {saving === "outline" ? "Saving…" : "Save outline"}
            </button>
            <button type="button" className="btn btn-primary sm:ml-auto" onClick={writeAll} disabled={batch || pending.length === 0 || !!saving}>
              {pending.length === 0 ? "All chapters written" : `Write ${pending.length} chapter${pending.length === 1 ? "" : "s"} (${pending.length} credit${pending.length === 1 ? "" : "s"})`}
            </button>
          </div>
          {outline.length >= plan.maxChapters && <p className="text-sm text-ink-soft">Your plan allows up to {plan.maxChapters} chapters. <Link href="/app/billing" className="font-semibold text-mint-700">Upgrade</Link> for longer books.</p>}
        </section>
      )}

      {tab === "write" && (
        <section className="mt-6 space-y-5" aria-label="Chapters">
          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <p className="font-semibold">{batch ? `Writing chapter ${(writing ?? 0) + 1} of ${chapters.length}…` : done === chapters.length ? "Every chapter is written. Review, then design and download." : `${pending.length} chapter${pending.length === 1 ? "" : "s"} still to write`}</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/5" role="progressbar" aria-valuemin={0} aria-valuemax={chapters.length} aria-valuenow={done} aria-label="Chapters written">
                <div className="h-full rounded-full bg-mint-500 transition-all" style={{ width: `${(done / Math.max(chapters.length, 1)) * 100}%` }} />
              </div>
            </div>
            {batch ? (
              <button type="button" className="btn btn-ghost" onClick={() => (cancelRef.current = true)}>Stop after this chapter</button>
            ) : pending.length > 0 ? (
              <button type="button" className="btn btn-primary" onClick={writeAll} disabled={writing !== null}>Write {pending.length} remaining ({pending.length} credit{pending.length === 1 ? "" : "s"})</button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setTab("design")}>Design & download →</button>
            )}
          </div>
          {chapters.map((c) => (
            <article key={c.id} className="card overflow-hidden" data-testid="chapter-card">
              <header className="flex flex-col gap-3 border-b border-black/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <p className="eyebrow">Chapter {c.position + 1}</p>
                  <h2 className="break-words display text-xl">{c.title}</h2>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {c.status === "done" && editing !== c.position && (
                    <button type="button" className="btn btn-ghost px-4 py-2 text-xs" onClick={() => { setEditing(c.position); setDraft(c.content); }}>Edit</button>
                  )}
                  <button
                    type="button"
                    className={`btn px-4 py-2 text-xs ${c.status === "done" ? "btn-ghost" : "btn-primary"}`}
                    disabled={writing !== null || batch}
                    onClick={() => {
                      if (c.status === "done" && !confirm("Rewrite this chapter? It uses 1 credit and replaces the current text.")) return;
                      void writeOne(c.position);
                    }}
                  >
                    {writing === c.position ? "Writing…" : c.status === "done" ? "Rewrite (1 credit)" : "Write (1 credit)"}
                  </button>
                </div>
              </header>
              <div className="p-4 sm:p-6">
                {editing === c.position ? (
                  <div className="space-y-3">
                    <label className="sr-only" htmlFor={`edit-${c.position}`}>Chapter text (Markdown)</label>
                    <textarea id={`edit-${c.position}`} className="input min-h-80 font-mono text-sm" value={draft} onChange={(e) => setDraft(e.target.value)} />
                    <p className="text-xs text-ink-soft">Markdown: ## for headings, - for bullets, - [ ] for checkboxes, **bold**, &gt; for a callout box.</p>
                    <div className="flex gap-2">
                      <button type="button" className="btn btn-primary" onClick={() => saveChapter(c.position)} disabled={saving === `ch${c.position}`}>{saving === `ch${c.position}` ? "Saving…" : "Save chapter"}</button>
                      <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                  </div>
                ) : c.status === "done" ? (
                  <div className="prose-book max-w-none" dangerouslySetInnerHTML={{ __html: toSafeHtml(c.content) }} />
                ) : writing === c.position ? (
                  <div className="space-y-2" aria-live="polite">
                    <p className="text-sm text-ink-soft">Writing this chapter. It usually takes 10 to 40 seconds.</p>
                    {[90, 75, 85, 60].map((w, i) => (
                      <div key={i} className="h-3 animate-pulse rounded bg-black/5" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-ink-soft">Not written yet.</p>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === "design" && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]" aria-label="Design and download">
          <div className="space-y-6">
            <fieldset className="card p-5 sm:p-6">
              <legend className="label float-left w-full text-base">Theme</legend>
              <div className="clear-both grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {THEMES.map((t) => {
                  const locked = !t.free && !plan.allThemes;
                  return (
                    <label key={t.id} className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl p-3 ring-1 ${design.theme === t.id ? "bg-mint-50 ring-2 ring-mint-500" : "ring-black/10"} ${locked ? "cursor-not-allowed opacity-60" : ""}`}>
                      <input type="radio" name="theme" className="sr-only" value={t.id} disabled={locked} checked={design.theme === t.id} onChange={() => setDesign({ ...design, theme: t.id })} />
                      <span className="flex h-12 w-full overflow-hidden rounded-lg" aria-hidden="true">
                        <span className="flex-1" style={{ background: t.coverBg }} />
                        <span className="w-1/3" style={{ background: t.accent }} />
                      </span>
                      <span className="text-sm font-medium">{t.name}</span>
                      {locked && <span className="absolute right-2 top-2 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-white">Paid</span>}
                    </label>
                  );
                })}
              </div>
              {!plan.allThemes && <p className="mt-3 text-sm text-ink-soft"><Link href="/app/billing" className="font-semibold text-mint-700">Upgrade</Link> to unlock all 8 themes.</p>}
            </fieldset>

            <div className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <label className="label" htmlFor="author">Author name on the cover</label>
                <input id="author" className="input" maxLength={80} value={design.authorName} onChange={(e) => setDesign({ ...design, authorName: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="ps">Page size</label>
                <select id="ps" className="input" value={design.pageSize} onChange={(e) => setDesign({ ...design, pageSize: e.target.value })}>
                  <option value="letter">US Letter</option>
                  <option value="a4">A4</option>
                  <option value="kdp6x9">6 × 9 in (KDP)</option>
                </select>
              </div>
            </div>

            <div className="card space-y-4 p-5 sm:p-6">
              <div>
                <h2 className="font-semibold">Call-to-action page</h2>
                <p className="text-sm text-ink-soft">Optional last page with a clickable button. Great for lead magnets.</p>
              </div>
              <div>
                <label className="label" htmlFor="ctaTitle">Heading</label>
                <input id="ctaTitle" className="input" maxLength={120} placeholder="e.g. Want help putting this into practice?" value={design.ctaTitle} onChange={(e) => setDesign({ ...design, ctaTitle: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="ctaText">Message</label>
                <textarea id="ctaText" className="input min-h-24" maxLength={600} placeholder="e.g. Book a free 20-minute call and we'll build your plan together." value={design.ctaText} onChange={(e) => setDesign({ ...design, ctaText: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="ctaUrl">Button link</label>
                <input id="ctaUrl" className="input" type="url" inputMode="url" maxLength={500} placeholder="https://yourwebsite.com/book" value={design.ctaUrl} onChange={(e) => setDesign({ ...design, ctaUrl: e.target.value })} />
              </div>
            </div>
            <button type="button" className="btn btn-ghost" onClick={saveDesign} disabled={!designDirty || saving === "design"}>{saving === "design" ? "Saving…" : "Save design"}</button>
          </div>

          <aside className="card h-fit space-y-5 p-5 lg:sticky lg:top-36">
            <BookMockup title={ebook.title} subtitle={ebook.subtitle} theme={design.theme} author={design.authorName} label={KIND_LABEL[ebook.kind] ?? "Ebook"} className="mx-auto w-40 text-[10px]" />
            {done === 0 ? (
              <p className="text-sm text-ink-soft">Write at least one chapter to download.</p>
            ) : (
              <div className="space-y-2">
                <a
                  href={`/api/ebooks/${ebook.id}/pdf`}
                  className="btn btn-primary w-full"
                  data-testid="download-pdf"
                  onClick={async (e) => {
                    if (designDirty) {
                      e.preventDefault();
                      if (await saveDesign()) window.location.href = `/api/ebooks/${ebook.id}/pdf`;
                    }
                  }}
                >
                  Download PDF
                </a>
                <a href={`/api/ebooks/${ebook.id}/pdf?inline=1`} target="_blank" rel="noopener" className="btn btn-ghost w-full">Preview PDF</a>
                <a href={`/api/ebooks/${ebook.id}/markdown`} className="btn btn-ghost w-full">Download Markdown</a>
                {done < chapters.length && <p className="text-xs text-ink-soft">{chapters.length - done} chapter(s) not written yet will be left out.</p>}
              </div>
            )}
            {plan.watermark && (
              <p className="rounded-xl bg-mint-50 p-3 text-xs text-mint-900">Free PDFs include a small “Made with Pagemint” line. <Link href="/app/billing" className="font-semibold underline">Upgrade</Link> to remove it.</p>
            )}
          </aside>
        </section>
      )}

      {outOfCredits && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-title"
          onClick={(e) => e.target === e.currentTarget && setOutOfCredits(false)}
          onKeyDown={(e) => e.key === "Escape" && setOutOfCredits(false)}
        >
          <div className="card w-full max-w-md bg-white p-6 shadow-2xl">
            <h2 id="credits-title" className="display text-2xl">You&apos;re out of credits</h2>
            <p className="mt-2 text-ink-soft">Everything you&apos;ve written is saved, and you can still edit and download it. To write more chapters, pick whichever suits you:</p>
            <ul className="mt-5 space-y-2 text-sm">
              <li className="rounded-xl bg-mint-50 p-3"><b>Starter, $19 a month:</b> 60 credits every month, all themes, no branding.</li>
              <li className="rounded-xl bg-black/[0.03] p-3"><b>30-credit top-up, $9:</b> one time, never expires.</li>
            </ul>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link href="/app/billing" className="btn btn-primary flex-1">See options</Link>
              <button type="button" className="btn btn-ghost" autoFocus onClick={() => setOutOfCredits(false)}>Not now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
