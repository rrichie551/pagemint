import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Affiliate Program: Earn 30% Recurring",
  description: "Recommend Pagemint and earn 30% of every payment for 12 months. Free to join.",
  alternates: { canonical: "/affiliates" },
};

export default function Affiliates() {
  return (
    <>
      <SiteHeader />
      <main className="container-x max-w-3xl pt-14">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Earn 30% for every customer you send</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Teach digital products, KDP, list building or online business? Share Pagemint with your audience and earn 30% of every payment they make for their first 12 months.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["30% recurring", "For 12 months on every plan and top-up."],
            ["30-day cookie", "You get credit if they sign up within 30 days."],
            ["Credits too", "Every paying referral also adds 20 credits to your account."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5">
              <p className="font-display text-xl font-bold text-mint-700">{t}</p>
              <p className="mt-1 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-12 font-display text-2xl font-bold">How to join</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-ink-soft">
          <li>Create a free account.</li>
          <li>Copy your referral link from your dashboard.</li>
          <li>Share it in your content, newsletter or community. Payouts are sent monthly once you pass $50.</li>
        </ol>
        <Link href="/signup" className="btn btn-primary mt-8">Get my referral link</Link>
      </main>
      <SiteFooter />
    </>
  );
}
