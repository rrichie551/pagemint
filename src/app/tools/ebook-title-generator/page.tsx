import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TitleGenerator } from "./TitleGenerator";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Free Ebook Title Generator (No Sign-Up)",
  description: "Get 10 ebook, lead magnet and KDP book title ideas with subtitles in seconds. Free, no sign-up. Then turn your favourite into a finished ebook.",
  alternates: { canonical: "/tools/ebook-title-generator" },
};

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="container-x pt-14">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint-700">Free tool</p>
        <h1 className="mt-2 text-center font-display text-4xl font-bold sm:text-5xl">Ebook title generator</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-ink-soft">Ten title and subtitle ideas for your ebook, lead magnet or KDP book. No sign-up needed.</p>
        <div className="mx-auto mt-10 max-w-3xl">
          <TitleGenerator />
        </div>
      </main>
      <Faq
        items={[
          { q: "What makes a good ebook title?", a: "A specific reader, a specific result and, ideally, a time frame. “The 7-Day Meal Prep Plan for Busy Nurses” beats “Healthy Eating”." },
          { q: "Should a lead magnet have a subtitle?", a: "Yes. The title grabs attention and the subtitle promises the outcome. Together they do the selling on your opt-in page." },
          { q: "Is this tool free?", a: "Yes, with a small hourly limit. When you've found a title you like, Pagemint can turn it into a full, designed ebook." },
        ]}
      />
      <SiteFooter />
    </>
  );
}
