import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { PLANS } from "@/lib/plans";
import { NewEbookForm } from "./NewEbookForm";

export const metadata = { title: "New ebook" };

export default async function NewEbookPage() {
  const user = (await getCurrentUser())!;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold">New ebook</h1>
      <p className="mt-1 text-ink-soft">Tell us your idea. You&apos;ll review the outline before anything is written. Planning is free.</p>
      <Suspense>
        <NewEbookForm maxChapters={PLANS[user.plan].maxChapters} credits={user.credits} allThemes={PLANS[user.plan].allThemes} />
      </Suspense>
    </div>
  );
}
