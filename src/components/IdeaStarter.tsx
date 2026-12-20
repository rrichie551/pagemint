"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function IdeaStarter({ placeholder, examples = [], kind, pageSize, dark = false }: { placeholder?: string; examples?: string[]; kind?: string; pageSize?: string; dark?: boolean }) {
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
        className="card flex flex-col gap-2 p-2 sm:flex-row sm:items-center"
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
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className={dark ? "text-mint-100/80" : "text-ink-soft"}>Try:</span>
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setIdea(ex)}
              className={`max-w-full truncate rounded-full px-3 py-1.5 text-left ring-1 ${dark ? "bg-white/10 text-white ring-white/20 hover:bg-white/20" : "bg-white text-ink ring-black/10 hover:bg-mint-50"}`}
            >
              {ex}
            </button>
          ))}
        </div>
      )}
      <p className={`mt-3 text-xs ${dark ? "text-mint-100/70" : "text-ink-soft"}`}>Free credits on sign-up. No card needed.</p>
    </div>
  );
}
