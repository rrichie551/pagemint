import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { IdeaStarter } from "@/components/IdeaStarter";
import { BookMockup } from "@/components/BookMockup";
import { Faq } from "@/components/Faq";
import { FinalCta } from "@/components/Marketing";
import { getUseCase, USE_CASES } from "@/lib/usecases";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUseCase((await params).slug);
  if (!u) return {};
  return { title: u.metaTitle, description: u.metaDescription, alternates: { canonical: `/for/${u.slug}` }, openGraph: { title: u.metaTitle, description: u.metaDescription } };
}

const THEME_BY_KIND: Record<string, string> = { lead_magnet: "mint", ebook: "forest", guide: "midnight", workbook: "ocean", checklist: "coral" };
const LABEL_BY_KIND: Record<string, string> = { lead_magnet: "Lead magnet", ebook: "Ebook", guide: "Guide", workbook: "Workbook", checklist: "Checklist" };

export default async function UseCasePage({ params }: Props) {
  const u = getUseCase((await params).slug);
  if (!u) notFound();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-mint-950 text-white">
          <div className="container-x grid grid-cols-1 items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-mint-300">{u.eyebrow}</p>
              <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">{u.h1}</h1>
              <p className="mt-5 max-w-xl text-lg text-mint-100/90">{u.sub}</p>
              <div className="mt-8 max-w-2xl">
                <IdeaStarter dark examples={u.ideas} kind={u.kind} pageSize={u.pageSize} placeholder={`e.g. ${u.ideas[0]}`} />
              </div>
            </div>
            <div className="mx-auto w-48 sm:w-56">
              <BookMockup title={u.ideas[0].replace(/^./, (c) => c.toUpperCase())} theme={THEME_BY_KIND[u.kind]} label={LABEL_BY_KIND[u.kind]} className="w-full text-[11px] sm:text-[13px]" />
            </div>
          </div>
        </section>

        <section className="container-x mt-20" aria-labelledby="pains">
          <h2 id="pains" className="font-display text-3xl font-bold">Sound familiar?</h2>
          <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {u.pains.map((p) => (
              <li key={p} className="card p-6 text-ink-soft">{p}</li>
            ))}
          </ul>
        </section>

        <section className="container-x mt-20" aria-labelledby="steps">
          <h2 id="steps" className="font-display text-3xl font-bold">How {u.label.toLowerCase()} use Pagemint</h2>
          <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {u.steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-100 font-bold text-mint-800">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link href={`/signup?kind=${u.kind}${u.pageSize ? `&pageSize=${u.pageSize}` : ""}`} className="btn btn-primary">Start free</Link>
          </div>
        </section>

        <section className="container-x mt-20" aria-labelledby="ideas">
          <h2 id="ideas" className="font-display text-3xl font-bold">Ideas to start with</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {u.ideas.map((idea) => (
              <Link key={idea} href={`/signup?idea=${encodeURIComponent(idea)}&kind=${u.kind}${u.pageSize ? `&pageSize=${u.pageSize}` : ""}`} className="card block p-5 hover:bg-mint-50">
                <p className="font-medium">{idea}</p>
                <p className="mt-2 text-sm font-semibold text-mint-700">Make this one →</p>
              </Link>
            ))}
          </div>
        </section>

        <Faq items={u.faq} />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
