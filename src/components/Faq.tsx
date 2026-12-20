export function Faq({ items, title = "Questions, answered" }: { items: { q: string; a: string }[]; title?: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section className="container-x mt-28 sm:mt-36" aria-labelledby="faq-title">
      <h2 id="faq-title" className="text-center display text-3xl leading-tight sm:text-[2.6rem]">{title}</h2>
      <div className="mx-auto mt-10 max-w-3xl divide-y divide-black/10 card">
        {items.map((i) => (
          <details key={i.q} className="group px-5 py-4 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 text-left font-semibold">
              {i.q}
              <span className="text-mint-600 transition group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-2 text-ink-soft">{i.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}
