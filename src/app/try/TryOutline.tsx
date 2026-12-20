"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookMockup } from "@/components/BookMockup";

type Outline = { title: string; subtitle: string; chapters: { title: string; summary: string }[] };
const KIND_LABEL: Record<string, string> = { lead_magnet: "Lead magnet", ebook: "Ebook", guide: "Guide", workbook: "Workbook", checklist: "Checklist" };

export function TryOutline() {
  const sp = useSearchParams();
  const kind = KIND_LABEL[sp.get("kind") ?? ""] ? sp.get("kind")! : "lead_magnet";
  const [idea, setIdea] = useState(sp.get("idea") ?? "");
  const [outline, setOutline] = useState<Outline | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  async function run(value: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/outline", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: value, kind }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setOutline(data.outline);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!started.current && idea.trim().length >= 10) {
      started.current = true;
      void run(idea);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signupHref = `/signup?${new URLSearchParams({ idea, kind, ...(sp.get("pageSize") ? { pageSize: sp.get("pageSize")! } : {}) })}`;

  return (
    <div className="mt-8">
      <form
        className="card flex flex-col gap-2 p-2 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          void run(idea);
        }}
      >
        <label htmlFor="try-idea" className="sr-only">Your ebook idea</label>
        <input id="try-idea" className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base focus:outline-none" value={idea} onChange={(e) => setIdea(e.target.value)} minLength={10} maxLength={600} required placeholder="e.g. A beginner's guide to meal prep for nurses on night shifts" />
        <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>{busy ? "Planning…" : outline ? "Try again" : "Show my outline"}</button>
      </form>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {busy && !outline && (
        <div className="card mt-6 space-y-3 p-6" aria-live="polite">
          <p className="text-sm text-ink-soft">Planning your chapters…</p>
          {[80, 65, 72, 58, 70].map((w, i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-black/5" style={{ width: `${w}%` }} />
          ))}
        </div>
      )}
      {outline && (
        <div className="card mt-6 overflow-hidden" data-testid="try-outline">
          <div className="flex flex-col items-center gap-6 bg-mint-50 p-6 sm:flex-row">
            <BookMockup title={outline.title} subtitle={outline.subtitle} label={KIND_LABEL[kind]} className="w-32 shrink-0 text-[9px]" />
            <div className="min-w-0 text-center sm:text-left">
              <h2 className="break-words font-display text-2xl font-bold">{outline.title}</h2>
              <p className="mt-1 text-ink-soft">{outline.subtitle}</p>
            </div>
          </div>
          <ol className="divide-y divide-black/5">
            {outline.chapters.map((c, i) => (
              <li key={i} className="flex gap-4 p-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint-100 font-bold text-mint-800">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold">{c.title}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{c.summary}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-col items-center gap-3 border-t border-black/5 p-6 text-center">
            <p className="font-semibold">Want every chapter written and designed as a PDF?</p>
            <Link href={signupHref} className="btn btn-primary w-full sm:w-auto">Write this ebook free</Link>
            <p className="text-xs text-ink-soft">Free credits on sign-up. No card needed. You can edit the outline first.</p>
          </div>
        </div>
      )}
    </div>
  );
}
