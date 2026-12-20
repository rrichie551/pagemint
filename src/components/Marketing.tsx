import Link from "next/link";
import { BookMockup } from "./BookMockup";
import { USE_CASES } from "@/lib/usecases";

export function HowItWorks() {
  const steps = [
    { n: "1", title: "Describe your idea", text: "One sentence is enough. Add your audience and pick a format: lead magnet, guide, workbook, checklist or full ebook." },
    { n: "2", title: "Shape the outline", text: "Pagemint plans the chapters. Rename, reorder, add or remove them before a single word is written." },
    { n: "3", title: "Write, edit, download", text: "Each chapter is written for you. Edit anything, pick a theme, add your call to action, and download a polished PDF." },
  ];
  return (
    <section id="how" className="container-x mt-24 scroll-mt-24" aria-labelledby="how-title">
      <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint-700">How it works</p>
      <h2 id="how-title" className="mt-2 text-center font-display text-3xl font-bold sm:text-4xl">From idea to finished PDF in three steps</h2>
      <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="card p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint-100 font-display text-lg font-bold text-mint-800">{s.n}</span>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Features() {
  const items = [
    ["You stay in control", "Approve the outline first, then edit or rewrite any chapter. Nothing is locked."],
    ["Designed, not just written", "A real cover, contents page with page numbers, chapter openers and styled callouts."],
    ["Built-in call to action", "End every ebook with a clickable button to your offer, booking page or shop."],
    ["Workbooks and checklists", "Exercises with checkboxes your readers can fill in, ready to print."],
    ["Amazon KDP ready", "Export a 6×9 inch interior, or US Letter and A4 for digital downloads."],
    ["Yours to keep", "Use it, sell it, give it away. Export PDF or Markdown to edit anywhere."],
  ];
  return (
    <section className="container-x mt-24" aria-labelledby="features-title">
      <h2 id="features-title" className="text-center font-display text-3xl font-bold sm:text-4xl">Everything between the idea and the download</h2>
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([t, d]) => (
          <div key={t} className="card p-6">
            <div className="h-1.5 w-10 rounded bg-mint-400" />
            <h3 className="mt-4 text-lg font-semibold">{t}</h3>
            <p className="mt-2 text-ink-soft">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const COVERS: Record<string, { title: string; sub: string; theme: string; label: string }> = {
  "lead-magnets": { title: "The 7-Day List Builder", sub: "Grow your first 1,000 subscribers", theme: "mint", label: "Lead magnet" },
  "amazon-kdp": { title: "Balcony Gardens", sub: "Grow food in small spaces", theme: "forest", label: "Ebook" },
  coaches: { title: "Lead the Remote Team", sub: "A 5-step framework for managers", theme: "midnight", label: "Guide" },
  "course-creators": { title: "Photo Basics Workbook", sub: "Exercises for every module", theme: "ocean", label: "Workbook" },
  "real-estate-agents": { title: "Your First Home in Austin", sub: "A buyer's guide, step by step", theme: "coral", label: "Lead magnet" },
  "digital-products": { title: "The Sourdough Week", sub: "A beginner's baking plan", theme: "blush", label: "Ebook" },
  agencies: { title: "Choosing Payroll Software", sub: "A buyer's guide for SaaS teams", theme: "plum", label: "Guide" },
};

export function UseCaseGrid() {
  return (
    <section id="examples" className="container-x mt-24 scroll-mt-24" aria-labelledby="uc-title">
      <h2 id="uc-title" className="text-center font-display text-3xl font-bold sm:text-4xl">Made for the way you work</h2>
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.slice(0, 6).map((u) => {
          const c = COVERS[u.slug];
          return (
            <Link key={u.slug} href={`/for/${u.slug}`} className="card group flex items-center gap-5 overflow-hidden p-5 transition hover:-translate-y-0.5">
              <BookMockup title={c.title} subtitle={c.sub} theme={c.theme} label={c.label} className="w-24 shrink-0 text-[9px]" />
              <div className="min-w-0">
                <h3 className="font-semibold">{u.label}</h3>
                <p className="mt-1 text-sm text-ink-soft">{u.eyebrow}</p>
                <span className="mt-2 inline-block text-sm font-semibold text-mint-700 group-hover:underline">See how →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function Compare() {
  const rows = [
    ["Plan the outline", "1 to 2 hours", "Under a minute"],
    ["Write 5 to 10 chapters", "2 to 5 days", "A few minutes"],
    ["Design cover and layout", "3 to 6 hours in a design tool", "Pick a theme"],
    ["Contents page and page numbers", "By hand", "Automatic"],
  ];
  return (
    <section className="container-x mt-24" aria-labelledby="compare-title">
      <h2 id="compare-title" className="text-center font-display text-3xl font-bold sm:text-4xl">Skip the week of chatbots and design tools</h2>
      <div className="card mx-auto mt-10 max-w-3xl overflow-hidden">
        <table className="w-full text-left text-sm sm:text-base">
          <thead className="bg-mint-50">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Step</th>
              <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Doing it by hand</th>
              <th scope="col" className="px-4 py-3 font-semibold text-mint-700 sm:px-6">With Pagemint</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {rows.map(([a, b, c]) => (
              <tr key={a}>
                <td className="px-4 py-3 font-medium sm:px-6">{a}</td>
                <td className="px-4 py-3 text-ink-soft sm:px-6">{b}</td>
                <td className="px-4 py-3 font-semibold text-mint-700 sm:px-6">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-center text-xs text-ink-soft">Typical times for a short ebook. Your mileage will vary.</p>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container-x mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-mint-900 px-6 py-14 text-center text-white sm:px-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-mint-500/30" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-mint-400/20" aria-hidden="true" />
        <h2 className="relative font-display text-3xl font-bold sm:text-4xl">Your next ebook is one sentence away</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-mint-100/90">Start free, see the outline in seconds, and download your first PDF today.</p>
        <Link href="/signup" className="btn btn-primary relative mt-8 bg-white text-mint-900 hover:bg-mint-50">Create my first ebook</Link>
      </div>
    </section>
  );
}
