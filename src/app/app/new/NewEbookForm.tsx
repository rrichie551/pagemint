"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/components/api";

const KINDS = [
  { id: "lead_magnet", label: "Lead magnet", hint: "Short and useful, ends with your offer" },
  { id: "ebook", label: "Ebook", hint: "A complete book to sell or publish" },
  { id: "guide", label: "How-to guide", hint: "Step-by-step instructions" },
  { id: "workbook", label: "Workbook", hint: "Exercises readers fill in" },
  { id: "checklist", label: "Checklist", hint: "Cheat sheets and checklists" },
];
const TONES = ["friendly", "professional", "bold", "playful", "academic", "inspirational"];
const LANGUAGES = ["English", "Spanish", "French", "German", "Portuguese", "Italian", "Dutch"];

export function NewEbookForm({ maxChapters, credits }: { maxChapters: number; credits: number; allThemes: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [idea, setIdea] = useState(sp.get("idea") ?? "");
  const [kind, setKind] = useState(KINDS.some((k) => k.id === sp.get("kind")) ? sp.get("kind")! : "lead_magnet");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("friendly");
  const [language, setLanguage] = useState("English");
  const [chapterCount, setChapterCount] = useState(Math.min(5, maxChapters));
  const [length, setLength] = useState("medium");
  const [pageSize, setPageSize] = useState(["letter", "a4", "kdp6x9"].includes(sp.get("pageSize") ?? "") ? sp.get("pageSize")! : "letter");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { ebook } = await api<{ ebook: { id: string } }>("/api/ebooks", { body: { idea, kind, audience, tone, language, chapterCount, length, pageSize } });
      router.push(`/app/ebooks/${ebook.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-8">
      <div className="card p-5 sm:p-6">
        <label htmlFor="idea" className="label text-base">What is it about?</label>
        <textarea
          id="idea"
          className="input min-h-32"
          required
          minLength={10}
          maxLength={3000}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="e.g. A 7-day plan that helps new coaches get their first 100 email subscribers, using free tools only. You can paste your own notes or framework here too."
        />
        <p className="mt-1 text-xs text-ink-soft">The more detail you add, especially your own experience, the better and more personal it gets.</p>
        <div className="mt-5">
          <label htmlFor="audience" className="label">Who is it for? <span className="font-normal text-ink-soft">(optional)</span></label>
          <input id="audience" className="input" maxLength={200} value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. Life coaches just starting out" />
        </div>
      </div>

      <fieldset className="card p-5 sm:p-6">
        <legend className="label float-left w-full text-base">Format</legend>
        <div className="clear-both grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          {KINDS.map((k) => (
            <label key={k.id} className={`flex cursor-pointer flex-col rounded-xl p-4 ring-1 transition ${kind === k.id ? "bg-mint-50 ring-2 ring-mint-500" : "ring-black/10 hover:bg-black/[0.02]"}`}>
              <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
              <span className="font-semibold">{k.label}</span>
              <span className="mt-0.5 text-sm text-ink-soft">{k.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="card grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label htmlFor="chapters" className="label">Chapters: {chapterCount}</label>
          <input id="chapters" type="range" min={3} max={maxChapters} value={chapterCount} onChange={(e) => setChapterCount(Number(e.target.value))} className="w-full accent-mint-600" />
          <p className="mt-1 text-xs text-ink-soft">Writing uses 1 credit per chapter. You have {credits}.{maxChapters < 20 && ` Up to ${maxChapters} on your plan.`}</p>
        </div>
        <div>
          <label htmlFor="length" className="label">Chapter length</label>
          <select id="length" className="input" value={length} onChange={(e) => setLength(e.target.value)}>
            <option value="short">Short (about 450 words)</option>
            <option value="medium">Medium (about 850 words)</option>
            <option value="long">Long (about 1,400 words)</option>
          </select>
        </div>
        <div>
          <label htmlFor="tone" className="label">Tone</label>
          <select id="tone" className="input capitalize" value={tone} onChange={(e) => setTone(e.target.value)}>
            {TONES.map((t) => (
              <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="language" className="label">Language</label>
          <select id="language" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pageSize" className="label">Page size</label>
          <select id="pageSize" className="input" value={pageSize} onChange={(e) => setPageSize(e.target.value)}>
            <option value="letter">US Letter (8.5 × 11 in), best for digital downloads</option>
            <option value="a4">A4</option>
            <option value="kdp6x9">6 × 9 in, for Amazon KDP paperbacks</option>
          </select>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="sticky bottom-0 -mx-4 border-t border-black/5 bg-cream/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? "Planning your outline…" : "Plan my outline (free)"}
        </button>
      </div>
    </form>
  );
}
