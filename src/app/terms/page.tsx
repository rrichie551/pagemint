import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

// TEMPLATE: have this reviewed before launch, and fill in the company name and address.
export default function Terms() {
  return (
    <>
      <SiteHeader />
      <main className="container-x prose-book max-w-3xl pt-14">
        <h1 className="font-display text-4xl font-bold">Terms of Service</h1>
        <p>Last updated: {process.env.NEXT_PUBLIC_LEGAL_UPDATED ?? "[date]"}</p>
        <p>These terms govern your use of Pagemint, operated by {process.env.NEXT_PUBLIC_COMPANY_NAME ?? "[Company name, LLC]"} (&quot;we&quot;). By creating an account you agree to them.</p>
        <h3>Your content</h3>
        <p>You own the ebooks you create, including the text we generate for you. You are responsible for reviewing it for accuracy and for how you use, publish or sell it, including following the rules of any marketplace you publish on.</p>
        <h3>Acceptable use</h3>
        <p>Don&apos;t use Pagemint to create content that is illegal, infringes others&apos; rights, impersonates people, or is designed to mislead readers. We may suspend accounts that do.</p>
        <h3>Plans, credits and billing</h3>
        <p>Paid plans renew automatically until cancelled. You can cancel at any time from your billing page; your plan stays active until the end of the paid period. Monthly credits roll over up to twice your monthly allowance. Top-up credits do not expire. Credits have no cash value.</p>
        <h3>Refunds</h3>
        <p>If you&apos;re not happy within 7 days of your first payment and have used fewer than 10 credits, contact us for a full refund.</p>
        <h3>Lifetime deal</h3>
        <p>The founding lifetime plan gives you the stated monthly credits for as long as Pagemint operates.</p>
        <h3>AI output</h3>
        <p>AI-generated text can contain mistakes. Pagemint is provided &quot;as is&quot; without warranties, and our liability is limited to the amount you paid us in the 12 months before a claim.</p>
        <h3>Contact</h3>
        <p>{process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "[support email]"}</p>
      </main>
      <SiteFooter />
    </>
  );
}
