import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { loadOwnedEbook, publicEbook } from "@/lib/ebooks";
import { HttpError } from "@/lib/http";
import { PLANS } from "@/lib/plans";
import { Editor } from "./Editor";

export const metadata = { title: "Edit ebook" };

export default async function EbookPage({ params }: { params: Promise<{ id: string }> }) {
  const user = (await getCurrentUser())!;
  const { id } = await params;
  try {
    const { ebook, chapters } = await loadOwnedEbook(user, id);
    return (
      <Editor
        initialEbook={JSON.parse(JSON.stringify(publicEbook(ebook)))}
        initialChapters={JSON.parse(JSON.stringify(chapters))}
        initialCredits={user.credits}
        plan={PLANS[user.plan]}
      />
    );
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) notFound();
    throw e;
  }
}
