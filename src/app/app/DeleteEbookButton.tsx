"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteEbookButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="rounded-full px-3 py-2 text-xs font-medium text-ink-soft hover:bg-red-50 hover:text-red-700"
      disabled={busy}
      onClick={async () => {
        if (!confirm(`Delete “${title}”? This can't be undone.`)) return;
        setBusy(true);
        await fetch(`/api/ebooks/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      {busy ? "Deleting…" : "Delete"}
    </button>
  );
}
