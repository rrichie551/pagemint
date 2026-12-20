import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PricingTable } from "@/components/PricingTable";
import { Faq } from "@/components/Faq";
import { HOME_FAQ } from "@/lib/usecases";
import { seatsLeftSafe } from "@/lib/seats";
import { lifetimeSeats } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Start free. Starter is $19 a month and Pro is $39 a month. One credit writes one chapter. Cancel any time.",
  alternates: { canonical: "/pricing" },
};
export const revalidate = 300;

export default async function PricingPage() {
  const seats = await seatsLeftSafe();
  return (
    <>
      <SiteHeader />
      <main className="container-x pt-14">
        <h1 className="text-center font-display text-4xl font-bold sm:text-5xl">Pricing</h1>
        <p className="mx-auto mb-10 mt-3 max-w-xl text-center text-ink-soft">Start free with credits for a short ebook. Upgrade to write more and remove the branding.</p>
        <PricingTable loggedIn={false} lifetimeSeatsLeft={seats} lifetimeSeatsTotal={lifetimeSeats()} />
      </main>
      <Faq items={HOME_FAQ.filter((f) => /credit|free|cancel|own/i.test(f.q))} />
      <SiteFooter />
    </>
  );
}
