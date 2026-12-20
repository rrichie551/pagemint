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
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(60%_55%_at_30%_0%,var(--color-mint-100),transparent)] opacity-70" aria-hidden="true" />
          <div className="container-x relative grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="eyebrow">{u.eyebrow}</p>
              <h1 className="display mt-4 text-[2.4rem] leading-[1.05] sm:text-[3.4rem]">{u.h1}</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{u.sub}</p>
              <div className="mt-8 max-w-2xl">
                <IdeaStarter examples={u.ideas} kind={u.kind} pageSize={u.pageSize} placeholder={`e.g. ${u.ideas[0]}`} />
              </div>
            </div>
            <div className="mx-auto w-48 sm:w-56">
              <BookMockup title={u.ideas[0].replace(/^./, (c) => c.toUpperCase())} theme={THEME_BY_KIND[u.kind]} label={LABEL_BY_KIND[u.kind]} className="w-full text-[11px] sm:text-[13px]" />
            </div>
          </div>
        </section>

        <section className="container-x mt-24 sm:mt-32" aria-labelledby="pains">
          <h2 id="pains" className="display text-3xl">Sound familiar?</h2>
          <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {u.pains.map((p) => (
              <li key={p} className="card p-6 text-ink-soft">{p}</li>
            ))}
          </ul>
        </section>

        <section className="container-x mt-24 sm:mt-32" aria-labelledby="steps">
          <h2 id="steps" className="display text-3xl">How {u.label.toLowerCase()} use Pagemint</h2>
          <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {u.steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="display text-sm text-mint-700">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link href={`/signup?kind=${u.kind}${u.pageSize ? `&pageSize=${u.pageSize}` : ""}`} className="btn btn-primary">Start free</Link>
          </div>
        </section>

        <section className="container-x mt-24 sm:mt-32" aria-labelledby="ideas">
          <h2 id="ideas" className="display text-3xl">Ideas to start with</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {u.ideas.map((idea) => (
              <Link key={idea} href={`/signup?idea=${encodeURIComponent(idea)}&kind=${u.kind}${u.pageSize ? `&pageSize=${u.pageSize}` : ""}`} className="card block p-5 hover:bg-mint-50">
                <p className="font-medium">{idea}</p>
                <p className="mt-2 text-sm font-medium text-mint-700">Make this one →</p>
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
