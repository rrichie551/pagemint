"use client";
import Link from "next/link";
import { useState } from "react";

type T = { title: string; subtitle: string; format: string };

export function TitleGenerator() {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [titles, setTitles] = useState<T[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/titles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, audience }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setTitles(data.titles);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="topic" className="label">Topic</label>
          <input id="topic" className="input" required minLength={3} maxLength={200} placeholder="e.g. Meal prep" value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div>
          <label htmlFor="aud" className="label">Audience <span className="font-normal text-ink-soft">(optional)</span></label>
          <input id="aud" className="input" maxLength={120} placeholder="e.g. Busy nurses" value={audience} onChange={(e) => setAudience(e.target.value)} />
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Thinking…" : "Get 10 titles"}</button>
      </form>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {titles.length > 0 && (
        <ul className="mt-6 grid gap-3" aria-live="polite">
          {titles.map((t) => (
            <li key={t.title} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="rounded-full bg-mint-100 px-2 py-0.5 text-xs font-semibold text-mint-800">{t.format}</span>
                <p className="mt-2 font-display text-lg font-semibold">{t.title}</p>
                <p className="text-sm text-ink-soft">{t.subtitle}</p>
              </div>
              <Link href={`/signup?idea=${encodeURIComponent(`${t.title}: ${t.subtitle}`)}`} className="btn btn-ghost shrink-0">Write this ebook</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
