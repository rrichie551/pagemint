"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function IdeaStarter({ placeholder, examples = [], kind, pageSize, dark = false, center = false }: { placeholder?: string; examples?: string[]; kind?: string; pageSize?: string; dark?: boolean; center?: boolean }) {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  function go(value: string) {
    const params = new URLSearchParams();
    if (value.trim()) params.set("idea", value.trim());
    if (kind) params.set("kind", kind);
    if (pageSize) params.set("pageSize", pageSize);
    router.push(value.trim().length >= 10 ? `/try?${params.toString()}` : `/signup?${params.toString()}`);
  }
  return (
    <div className="w-full">
      <form
        className="flex flex-col gap-2 rounded-[22px] bg-white p-2 shadow-[0_1px_2px_rgba(16,32,28,0.04),0_12px_32px_-16px_rgba(16,32,28,0.25)] ring-1 ring-line sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          go(idea);
        }}
      >
        <label htmlFor="idea-starter" className="sr-only">What is your ebook about?</label>
        <input
          id="idea-starter"
          className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base focus:outline-none"
          placeholder={placeholder ?? "e.g. A 7-day plan to grow an email list from zero"}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          maxLength={300}
        />
        <button type="submit" className="btn btn-primary w-full sm:w-auto">Create my ebook free</button>
      </form>
      {examples.length > 0 && (
        <div className={`mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm ${center ? "justify-center" : ""}`}>
          <span className={dark ? "text-mint-100/80" : "text-ink-soft"}>Try:</span>
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setIdea(ex)}
              className={`max-w-full truncate rounded-full px-3 py-1 text-left transition ${dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-ink/[0.04] text-ink-soft hover:bg-ink/[0.08] hover:text-ink"}`}
            >
              {ex}
            </button>
          ))}
        </div>
      )}
      <p className={`mt-3 text-xs ${center ? "text-center" : ""} ${dark ? "text-mint-100/70" : "text-ink-soft/80"}`}>Free to try. No card needed.</p>
    </div>
  );
}
