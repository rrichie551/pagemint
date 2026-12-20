import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { IdeaStarter } from "@/components/IdeaStarter";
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
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(60%_55%_at_50%_0%,var(--color-mint-100),transparent)] opacity-70" aria-hidden="true" />
          <div className="container-x relative pt-16 text-center sm:pt-24 lg:pt-28">
            <p className="eyebrow rise">AI ebook and lead magnet generator</p>
            <h1 className="display rise rise-2 mx-auto mt-5 max-w-4xl text-[2.6rem] leading-[1.03] sm:text-6xl lg:text-[4.5rem]">
              Turn any idea into a finished, <span className="text-mint-700">designed ebook</span>
            </h1>
            <p className="rise rise-3 mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Describe it in one sentence. Pagemint plans the outline, writes every chapter and hands you a polished PDF, ready to grow your list or sell.
            </p>
            <div className="rise rise-4 mx-auto mt-10 max-w-2xl text-left">
              <IdeaStarter center examples={["Lead magnet for a yoga studio", "Budgeting guide for students", "Checklist for first-time landlords"]} />
            </div>
          </div>
          <div className="container-x relative mt-16 sm:mt-20">
            <img
              src="/images/app-preview.png"
              width={1600}
              height={1040}
              alt="The Pagemint editor showing a written chapter on a laptop and a phone"
              className="mx-auto w-full max-w-5xl"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="container-x mt-12 text-center">
            <p className="text-sm text-ink-soft">
              Made for{" "}
              {USE_CASES.map((u, i) => (
                <span key={u.slug}>
                  <Link href={`/for/${u.slug}`} className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                    {u.label.toLowerCase()}
                  </Link>
                  {i < USE_CASES.length - 2 ? ", " : i === USE_CASES.length - 2 ? " and " : "."}
                </span>
              ))}
            </p>
          </div>
        </section>
        <HowItWorks />
        <Features />
        <UseCaseGrid />
        <Compare />
        <section id="pricing" className="container-x mt-28 sm:mt-36 scroll-mt-24" aria-labelledby="pricing-title">
          <h2 id="pricing-title" className="text-center display text-3xl leading-tight sm:text-[2.6rem]">Simple pricing. Start free.</h2>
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
