import { route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { loadOwnedEbook } from "@/lib/ebooks";
import { pdfFileName } from "@/lib/pdf";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const { ebook, chapters } = await loadOwnedEbook(user, id);
  const parts = [`# ${ebook.title}`, ebook.subtitle ? `_${ebook.subtitle}_` : "", ebook.authorName ? `By ${ebook.authorName}` : ""];
  chapters.forEach((c, i) => parts.push(`\n## Chapter ${i + 1}: ${c.title}\n\n${c.content.replace(/^## /gm, "### ")}`));
  if (ebook.ctaTitle) parts.push(`\n## ${ebook.ctaTitle}\n\n${ebook.ctaText}\n\n${ebook.ctaUrl}`);
  return new Response(parts.filter(Boolean).join("\n\n") + "\n", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${pdfFileName(ebook.title).replace(/\.pdf$/, ".md")}"`,
    },
  });
});
