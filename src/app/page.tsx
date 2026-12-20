import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { IdeaStarter } from "@/components/IdeaStarter";
import { BookMockup } from "@/components/BookMockup";
import { Compare, Features, FinalCta, HowItWorks, UseCaseGrid } from "@/components/Marketing";
import { Faq } from "@/components/Faq";
import { PricingTable } from "@/components/PricingTable";
import { HOME_FAQ, USE_CASES } from "@/lib/usecases";
import { seatsLeftSafe } from "@/lib/seats";
import { lifetimeSeats } from "@/lib/plans";
import { appUrl } from "@/lib/config";

export const revalidate = 300;

export default async function Home() {
  const seats = await seatsLeftSafe();
  const appLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Pagemint",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: appUrl(),
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free" },
      { "@type": "Offer", price: "19", priceCurrency: "USD", name: "Starter (monthly)" },
      { "@type": "Offer", price: "39", priceCurrency: "USD", name: "Pro (monthly)" },
    ],
  };
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-mint-200/50 blur-3xl" aria-hidden="true" />
          <div className="container-x relative grid grid-cols-1 items-center gap-12 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-mint-800 ring-1 ring-mint-200">
                <span className="h-2 w-2 rounded-full bg-mint-500" /> AI ebook and lead magnet generator
              </p>
              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Turn any idea into a finished, designed ebook <span className="text-mint-600">in minutes</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-ink-soft">
                Pagemint plans the outline, writes every chapter and lays it all out as a polished PDF, so you can grow your list, sell digital products or publish on KDP this week.
              </p>
              <div className="mt-8 max-w-2xl">
                <IdeaStarter examples={["Lead magnet for a yoga studio", "Budgeting guide for students", "Checklist for first-time landlords"]} />
              </div>
            </div>
            <div className="relative mx-auto h-[300px] w-full max-w-[380px] sm:h-[360px]">
              <BookMockup title="The 7-Day List Builder" subtitle="Grow your first 1,000 subscribers" theme="mint" label="Lead magnet" author="Your name" className="absolute left-[6%] top-6 w-[48%] text-[11px] sm:text-[13px]" />
              <BookMockup title="Balcony Gardens" subtitle="Grow food in small spaces" theme="forest" label="Ebook" className="absolute right-[4%] top-0 w-[42%] text-[10px] sm:text-[12px]" />
              <BookMockup title="Lead the Remote Team" subtitle="A 5-step framework" theme="midnight" label="Guide" className="absolute bottom-0 left-[30%] w-[44%] text-[10px] sm:text-[12px]" />
            </div>
          </div>
          <div className="container-x pb-6">
            <p className="text-sm text-ink-soft">Made for</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {USE_CASES.map((u) => (
                <Link key={u.slug} href={`/for/${u.slug}`} className="rounded-full bg-white px-3 py-1.5 text-sm font-medium ring-1 ring-black/10 hover:bg-mint-50">
                  {u.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
        <HowItWorks />
        <section className="container-x mt-16" aria-label="Pagemint editor preview">
          <img src="/images/app-preview.png" width={1600} height={1040} alt="The Pagemint editor showing a written chapter on a laptop and a phone" className="mx-auto w-full max-w-5xl" loading="lazy" decoding="async" />
        </section>
        <Features />
        <UseCaseGrid />
        <Compare />
        <section id="pricing" className="container-x mt-24 scroll-mt-24" aria-labelledby="pricing-title">
          <h2 id="pricing-title" className="text-center font-display text-3xl font-bold sm:text-4xl">Simple pricing. Start free.</h2>
          <p className="mx-auto mb-10 mt-3 max-w-xl text-center text-ink-soft">Every account starts with free credits. Upgrade when you&apos;re ready to remove the branding and write more.</p>
          <PricingTable loggedIn={false} lifetimeSeatsLeft={seats} lifetimeSeatsTotal={lifetimeSeats()} />
        </section>
        <Faq items={HOME_FAQ} />
        <FinalCta />
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
