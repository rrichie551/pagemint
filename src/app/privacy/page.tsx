import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

// TEMPLATE: have this reviewed before launch.
export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="container-x prose-book max-w-3xl pt-14">
        <h1 className="font-display text-4xl font-bold">Privacy Policy</h1>
        <p>Last updated: {process.env.NEXT_PUBLIC_LEGAL_UPDATED ?? "[date]"}</p>
        <h3>What we collect</h3>
        <ul>
          <li>Your account details: email, name and a hashed password.</li>
          <li>The ideas, outlines and chapters you create.</li>
          <li>Billing details, handled by Stripe. We never see or store your card number.</li>
          <li>Which page or campaign brought you to us, and who referred you, if anyone.</li>
        </ul>
        <h3>How we use it</h3>
        <p>To run your account, write your ebooks, take payments, send account emails and improve the product. We don&apos;t sell your data.</p>
        <h3>Who we share it with</h3>
        <p>Service providers that run Pagemint: our hosting and database provider, our AI model provider (your ideas and outlines are sent to it to write your chapters), Stripe for payments and our email provider.</p>
        <h3>Your choices</h3>
        <p>You can delete any ebook at any time. To delete your account and data, email {process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "[support email]"}.</p>
        <h3>Cookies</h3>
        <p>We use a sign-in cookie, and cookies that remember a referral or campaign for 30 days. No advertising cookies.</p>
      </main>
      <SiteFooter />
    </>
  );
}
