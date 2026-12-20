import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TryOutline } from "./TryOutline";

export const metadata: Metadata = {
  title: "Free Ebook Outline Generator",
  description: "Type your idea and see a full ebook or lead magnet outline in seconds. No sign-up needed.",
  alternates: { canonical: "/try" },
};

export default function TryPage() {
  return (
    <>
      <SiteHeader />
      <main className="container-x max-w-3xl pt-12">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint-700">Free, no sign-up</p>
        <h1 className="mt-2 text-center font-display text-4xl font-bold sm:text-5xl">See your ebook&apos;s outline</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-ink-soft">Type your idea. You&apos;ll get a title, subtitle and five chapters in seconds. Like it? Create a free account to write it.</p>
        <Suspense>
          <TryOutline />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
