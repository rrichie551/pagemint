import { HttpError, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { loadOwnedEbook } from "@/lib/ebooks";
import { pdfFileName, renderEbookPdf } from "@/lib/pdf";
import { PLANS } from "@/lib/plans";

export const runtime = "nodejs";
export const maxDuration = 60;
type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const { ebook, chapters } = await loadOwnedEbook(user, id);
  if (!chapters.some((c) => c.content.trim())) throw new HttpError(409, "Write at least one chapter before downloading.", "empty");
  const pdf = await renderEbookPdf(ebook, chapters, { watermark: PLANS[user.plan].watermark });
  const inline = new URL(req.url).searchParams.get("inline") === "1";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(pdf.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${pdfFileName(ebook.title)}"`,
      "Cache-Control": "private, no-store",
    },
  });
});
