export type UseCase = {
  slug: string;
  label: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  sub: string;
  kind: "lead_magnet" | "ebook" | "guide" | "workbook" | "checklist";
  pageSize?: "letter" | "a4" | "kdp6x9";
  pains: string[];
  steps: { title: string; text: string }[];
  ideas: string[];
  faq: { q: string; a: string }[];
};

export const USE_CASES: UseCase[] = [
  {
    slug: "lead-magnets",
    label: "Lead magnets",
    metaTitle: "AI Lead Magnet Generator: Make a PDF Lead Magnet in Minutes",
    metaDescription:
      "Turn your expertise into a designed PDF lead magnet that grows your email list. Pick a topic, review the outline, download a polished PDF with your call to action.",
    eyebrow: "For marketers and creators",
    h1: "A lead magnet people actually want, ready before your coffee cools",
    sub: "Pagemint plans, writes and designs a short, useful PDF that ends with your call to action, so every download moves people toward your offer.",
    kind: "lead_magnet",
    pains: [
      "You know a free guide would grow your list, but writing one keeps slipping down the to-do list.",
      "Canva layouts take hours, and the result still looks homemade.",
      "Generic AI text reads like filler, and readers can tell.",
    ],
    steps: [
      { title: "Describe your audience", text: "Say who it's for and the one problem it solves." },
      { title: "Shape the outline", text: "Edit chapter titles and points before anything is written." },
      { title: "Add your call to action", text: "Your offer, booking link or product goes on the last page as a clickable button." },
    ],
    ideas: [
      "7-day email list growth plan for new coaches",
      "Checklist for launching a Shopify store in a weekend",
      "Beginner's guide to meal prep for busy parents",
    ],
    faq: [
      { q: "How long should a lead magnet be?", a: "Short wins. Five chapters of a few hundred words each is usually enough to deliver a quick win and leave readers wanting your paid offer." },
      { q: "Can I add a link to my offer?", a: "Yes. Every ebook can end with a call-to-action page with a clickable button to your website, booking page or product." },
      { q: "Do I own the content?", a: "Yes. You can use, edit, sell or give away everything you create." },
    ],
  },
  {
    slug: "amazon-kdp",
    label: "Amazon KDP",
    metaTitle: "AI Book Generator for Amazon KDP: 6×9 Interiors in Minutes",
    metaDescription:
      "Draft non-fiction books for Amazon KDP with a 6×9 interior PDF, table of contents and chapter layout. Edit every chapter before you publish.",
    eyebrow: "For Kindle and KDP publishers",
    h1: "Draft your next KDP book with a print-ready 6×9 interior",
    sub: "Go from niche idea to a structured, edited manuscript with a clean 6×9 interior, table of contents and chapter openers, then make it yours before you publish.",
    kind: "ebook",
    pageSize: "kdp6x9",
    pains: [
      "Outlining a whole book from scratch takes days.",
      "Formatting a print interior is fiddly and easy to get wrong.",
      "Fully AI-written books get flagged by readers. You need a draft you can edit and improve.",
    ],
    steps: [
      { title: "Pick a niche", text: "Start from a topic that already sells, or use the free title generator." },
      { title: "Review every chapter", text: "Edit, rewrite or regenerate any chapter until it's yours." },
      { title: "Export the interior", text: "Download a 6×9 PDF with contents and page numbers." },
    ],
    ideas: [
      "Beginner's guide to container gardening on a balcony",
      "Budgeting workbook for first-time renters",
      "Daily gratitude journal prompts for teachers",
    ],
    faq: [
      { q: "Does Amazon allow AI-assisted books?", a: "Amazon KDP asks you to tell them when content is AI-generated when you publish. Always review and edit the draft so it's accurate and genuinely useful, and check KDP's current content guidelines." },
      { q: "What trim size do you export?", a: "Choose 6×9 inches for KDP paperbacks, or US Letter and A4 for digital downloads." },
      { q: "Can I make a cover?", a: "Each export includes a designed cover page. For a KDP paperback you'll still need a full wrap cover sized to your page count." },
    ],
  },
  {
    slug: "coaches",
    label: "Coaches",
    metaTitle: "AI Ebook Creator for Coaches and Consultants",
    metaDescription:
      "Package your coaching method into a branded ebook or workbook. Build authority, warm up leads and book more calls.",
    eyebrow: "For coaches and consultants",
    h1: "Turn your coaching method into a book clients read before the first call",
    sub: "Pagemint helps you package what you already teach into a branded guide or workbook that builds trust and books calls.",
    kind: "guide",
    pains: [
      "You explain the same framework on every discovery call.",
      "Prospects want proof you know your stuff before they book.",
      "Writing a book feels like a six-month project.",
    ],
    steps: [
      { title: "Describe your method", text: "Paste your framework, steps or talking points." },
      { title: "Choose a format", text: "A guide for authority, or a workbook clients fill in." },
      { title: "Send people to book", text: "The last page links straight to your booking page." },
    ],
    ideas: [
      "The 5-step framework I use to help managers lead remote teams",
      "Workbook for burned-out founders planning a sustainable week",
      "A first-time marathon runner's 16-week mindset guide",
    ],
    faq: [
      { q: "Will it sound like me?", a: "Pick a tone, paste your own notes into the idea, and edit any chapter in the built-in editor. The more of your method you include, the more it sounds like you." },
      { q: "Can clients write in the workbook?", a: "Workbooks include exercises and checkbox prompts. Clients can print them or annotate the PDF." },
      { q: "Can I put my name on the cover?", a: "Yes. Add your name as the author and it appears on the cover." },
    ],
  },
  {
    slug: "course-creators",
    label: "Course creators",
    metaTitle: "AI Workbook and Companion Guide Generator for Online Courses",
    metaDescription: "Create course workbooks, companion guides and bonus PDFs that raise completion rates and the value of your course.",
    eyebrow: "For course creators",
    h1: "Workbooks and bonus guides that make your course worth more",
    sub: "Add a companion workbook, a cheat sheet or a bonus guide to every module without spending a weekend in a design tool.",
    kind: "workbook",
    pains: [
      "Students drop off when there's nothing to do between videos.",
      "Bonuses sell courses, but each one takes days to make.",
      "Your course pages promise a workbook you haven't made yet.",
    ],
    steps: [
      { title: "List your modules", text: "Paste your module titles as the idea." },
      { title: "Get exercises per chapter", text: "Each chapter gets exercises and checkboxes." },
      { title: "Attach the PDF", text: "Upload it to Teachable, Kajabi, Thinkific or wherever you teach." },
    ],
    ideas: [
      "Companion workbook for a beginner photography course",
      "Cheat sheet bundle for an Excel formulas course",
      "Bonus guide: 30 prompts for faster blog writing",
    ],
    faq: [
      { q: "Which course platforms does it work with?", a: "Any of them. You download a standard PDF that you can upload anywhere." },
      { q: "Can I make several workbooks?", a: "Yes. Paid plans include enough credits for several workbooks a month, and you can top up any time." },
      { q: "Can I edit the exercises?", a: "Every chapter is editable before you export." },
    ],
  },
  {
    slug: "real-estate-agents",
    label: "Real estate agents",
    metaTitle: "AI Buyer and Seller Guide Generator for Real Estate Agents",
    metaDescription: "Create branded home buyer and seller guides that capture leads from your website, open houses and ads.",
    eyebrow: "For real estate agents",
    h1: "Branded buyer and seller guides that turn browsers into clients",
    sub: "Make a local, branded guide for buyers, sellers or newcomers in minutes, and capture leads at open houses and on your site.",
    kind: "lead_magnet",
    pains: [
      "Portal leads go cold because you have nothing useful to send.",
      "Brokerage templates look like everyone else's.",
      "You don't have time to write a guide between showings.",
    ],
    steps: [
      { title: "Name your market", text: "Add your city or neighbourhood for local relevance." },
      { title: "Pick the guide", text: "First-time buyers, sellers, relocation or investors." },
      { title: "Link to your calendar", text: "The last page invites readers to book a call." },
    ],
    ideas: [
      "First-time home buyer guide for Austin, Texas",
      "How to prepare your home to sell in 30 days",
      "Relocation guide for families moving to Denver",
    ],
    faq: [
      { q: "Is the local information accurate?", a: "Treat local details as a draft. Check prices, rules and figures for your market before you share the guide." },
      { q: "Can I add my brokerage details?", a: "Add your name on the cover and your contact link on the final page." },
      { q: "How do I collect leads with it?", a: "Offer the PDF on your website, landing page or open-house sign-in in exchange for an email address." },
    ],
  },
  {
    slug: "digital-products",
    label: "Digital product sellers",
    metaTitle: "AI Ebook Maker for Etsy, Gumroad and Digital Product Sellers",
    metaDescription: "Create sellable guides, workbooks and checklists for Etsy, Gumroad, Stan Store and Payhip. You own everything you make.",
    eyebrow: "For Etsy, Gumroad and Stan Store sellers",
    h1: "Make digital products you can sell this week",
    sub: "Create guides, workbooks and checklists with a professional look, then list them on Etsy, Gumroad, Payhip or your Stan Store.",
    kind: "ebook",
    pains: [
      "Every new product means days of writing and layout.",
      "Templates from marketplaces look the same as everyone else's.",
      "You want to test lots of niches quickly.",
    ],
    steps: [
      { title: "Pick a niche", text: "Use the free title generator to find angles." },
      { title: "Create and polish", text: "Edit the chapters and choose a theme that fits your shop." },
      { title: "List it", text: "Upload the PDF to your store and start selling." },
    ],
    ideas: [
      "Wedding planning checklist and 12-month timeline",
      "Beginner's sourdough guide with a weekly baking plan",
      "Side hustle starter workbook for nurses",
    ],
    faq: [
      { q: "Can I sell what I make?", a: "Yes, you own your content. Please review it, make it genuinely useful, and follow each marketplace's rules on AI-assisted products." },
      { q: "How many products can I make?", a: "Starter covers several ebooks a month, Pro covers many more, and you can top up with credit packs." },
      { q: "Is there a watermark?", a: "Only on the free plan. Paid plans export clean PDFs." },
    ],
  },
  {
    slug: "agencies",
    label: "Agencies",
    metaTitle: "Lead Magnet Generator for Marketing Agencies",
    metaDescription: "Produce client lead magnets, guides and reports in minutes. Deliver more, faster, with each client's name on the cover.",
    eyebrow: "For marketing agencies",
    h1: "Deliver client lead magnets in an afternoon, not a sprint",
    sub: "Plan, write and design lead magnets for every client, with their name on the cover and their offer on the last page.",
    kind: "lead_magnet",
    pains: [
      "Every client wants a lead magnet, and each one eats a week of team time.",
      "Freelance writers are slow and expensive for first drafts.",
      "Clients want to see options before they commit.",
    ],
    steps: [
      { title: "Brief it in a sentence", text: "Client, audience and offer is all it needs." },
      { title: "Show the outline", text: "Get sign-off on the structure before anything is written." },
      { title: "Hand over the PDF", text: "Each client's name on the cover, their link on the last page." },
    ],
    ideas: [
      "Dentist practice guide: 10 questions to ask before getting veneers",
      "SaaS buyer's guide to choosing payroll software",
      "Gym lead magnet: 4-week beginner strength plan",
    ],
    faq: [
      { q: "Is there a plan for agencies?", a: "Pro includes 200 credits a month, enough for dozens of short lead magnets. Contact us if you need more." },
      { q: "Can I remove your branding?", a: "Yes. Paid plans export without any Pagemint branding." },
      { q: "Can clients edit the result?", a: "You can edit everything in the app before you export, and send clients the PDF." },
    ],
  },
];

export function getUseCase(slug: string) {
  return USE_CASES.find((u) => u.slug === slug);
}

export const HOME_FAQ = [
  { q: "What can I make with Pagemint?", a: "Lead magnets, ebooks, how-to guides, workbooks and checklists. You get a designed PDF with a cover, contents page, chapters and an optional call-to-action page." },
  { q: "How does it work?", a: "Describe your idea. Pagemint plans an outline you can edit, writes each chapter, and lays it all out in the theme you pick. You can edit any chapter before you download." },
  { q: "Is it free to try?", a: "Yes. Every new account gets free credits, enough for a short ebook, with no card needed." },
  { q: "What's a credit?", a: "Writing one chapter uses one credit. Planning outlines and downloading PDFs are free." },
  { q: "Do I own what I create?", a: "Yes. You can use, edit, sell or give away anything you make." },
  { q: "Is the content original?", a: "Chapters are written fresh for your idea each time. As with any AI tool, review facts and add your own experience before you publish." },
  { q: "Can I cancel any time?", a: "Yes. You can cancel in one click from your billing page, and your plan stays active until the end of the period you paid for." },
];
