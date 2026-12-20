# Pagemint launch plan: zero ad budget

Goal: as many sign-ups as possible, as fast as possible, turned into paying customers, without spending money on ads.

## What the Starter Story videos say, and what we take from them

| Source (video) | What worked for them | What Pagemint does with it |
|---|---|---|
| Get Ebook AI (#12, the app we're modelling) | A separate landing page for each use case; a small free tool on the KDP page; upsells (credits, extras) to raise what each customer is worth; constant new creatives. Their engine was Meta ads at $20-30K a month. | 7 use-case landing pages are built (`/for/...`), a free title generator and a free outline generator are live, credit top-ups and a lifetime deal are the upsells. We swap paid Meta ads for the same "many angles, many creatives" idea on free channels (Pinterest, TikTok, Reddit, X). |
| "$250K/month SaaS first 100 users" (#55) | Product Hunt launch in week 1, Reddit posts that hit 400 upvotes, high-intent SEO ("X alternative", "X pricing"), then building in public on X from about day 50. No paid channels. Link in the second tweet, not the first. | Same order: Product Hunt week 1, Reddit value posts, comparison pages, daily build-in-public posts. |
| Ungated free tools (#71) | Dozens of free tools, and the product itself ungated so people try it before signing up. | `/try` shows a full outline with no account. The title generator needs no account. Sign-up comes when they want the chapters written. |
| Programmatic SEO (#33) | Half of revenue from programmatic SEO pages. | Use-case pages are data-driven (`src/lib/usecases.ts`); add one page per niche each week (see SEO below). |
| Stacker (#7) | TikTok photo slideshows, 2-3 a day on a few accounts, posted by the founder, later a VA. | Slideshow scripts below; post them on TikTok and Instagram from day 1. |
| MagicSlides (#13), Voicy (#20) | Lifetime deals bring cash up front; a YouTube tutorial channel per product brought organic sign-ups. | Founding lifetime deal ($129, capped at 300 seats, live seat counter). Short YouTube tutorials below. |
| CalBuddy and others | Creators paid with a revenue share instead of cash. | Affiliate program: 30% for 12 months, page at `/affiliates`. Pay only after they bring revenue. |

These are the founders' own claims from the videos. None are verified.

## Pricing and conversion (already built)

- **Free:** 6 credits on sign-up (one short ebook), no card. Free PDFs carry a small "Made with Pagemint" line, which is also free marketing every time a lead magnet is shared.
- **Starter $19/month or $190/year; Pro $39/month or $390/year.** Undercuts Get Ebook AI's $29 entry price.
- **Founding lifetime $129**, 60 credits a month, capped at 300 seats with a real counter. This is the fastest way to raise cash with no budget.
- **Credit top-ups** ($9 and $24) shown the moment someone runs out (the out-of-credits prompt) and on the billing page.
- **Referral loop:** a friend gets 3 bonus credits; you get 20 when they pay.
- **Every use-case page and the hero** go straight to an outline preview, so people see value before the sign-up form.

Conversion levers to add next (small builds, in this order):
1. A 5-email onboarding sequence through Resend (free plan): day 0 welcome, day 1 "finish your first ebook", day 3 example lead magnets, day 5 lifetime deal reminder, day 7 "your free credits are waiting". Copy is in `marketing/COPY.md`.
2. Show the yearly price as "2 months free" on the out-of-credits prompt.
3. A one-time 20% coupon (Stripe promotion code) in email 5; checkout already accepts promotion codes.

## Week by week

### Week 0: before launch (you)
- [ ] Buy the domain and point it at your server (see `docs/DEPLOY.md`).
- [ ] Create Stripe products with `npm run stripe:setup` (test key first, then live), turn on the customer portal.
- [ ] Get a free Gemini API key and set it.
- [ ] Set up Resend's free plan for password-reset and welcome emails.
- [ ] Create accounts named Pagemint on: X, TikTok, Instagram, Pinterest (business account), YouTube, Reddit, Product Hunt, LinkedIn. Use `marketing/images/avatar.png` and `x-header.png`.
- [ ] Make 5 example ebooks with the app and keep the PDFs. They're your proof in every post.

### Week 1: launch
- **Day 1:** Product Hunt launch (copy and gallery images ready). Post the launch on X and LinkedIn with the demo PDF.
- **Day 1-3:** Submit to free directories: There's An AI For That, Futurepedia, Toolify, AI Tools Directory, SaaSHub, AlternativeTo, BetaList, Uneed, Microlaunch, Peerlist, Fazier, Indie Hackers products. Each is a backlink and a trickle of sign-ups. (Check each site's current rules; some charge for fast-track, skip those.)
- **Daily:** 3 TikTok/Instagram slideshows, 3 Pinterest pins, 1 X post, answer 5 Reddit questions where an ebook or lead magnet genuinely helps.

### Weeks 2-4: find the angle that works
- Keep posting daily. Every Friday, check which channel and which use case brought sign-ups (sign-ups store `utm_source` and `utm_campaign`; tag every link you post, for example `?utm_source=pinterest&utm_campaign=kdp`).
- Double down on the best 2 channels and the best 2 use cases, like Get Ebook AI did with creatives.
- Recruit 10 affiliates (KDP YouTubers, digital-product creators, coaching communities). Outreach template in `COPY.md`.

### Month 2-3: compound
- Add a new `/for/...` niche page each week (pet trainers, fitness coaches, therapists, wedding planners, nutritionists, Etsy printables, newsletter writers).
- Write comparison pages ("Pagemint vs Designrr", "Beacon alternative", "Canva ebook alternative"). Check each competitor's current pricing and features before publishing; these pages rank for buyers who are ready to pay.
- Publish one YouTube tutorial a week.
- Consider AppSumo: it takes a large share of each sale but costs nothing up front and brings thousands of buyers. Apply once the product has 20+ paying users and solid reviews.
- Once revenue covers it, test Meta ads the way Get Ebook AI did: start around $20-30 a day on the best organic creative and the best use-case page, and raise spend only while it pays back. Ad copy is ready in `COPY.md`.

## Channels in order of expected return

1. **Pinterest:** people search Pinterest for "lead magnet ideas", "KDP low content", "digital products to sell". Pins keep sending traffic for months. 3 pins a day, each to a different use-case page. 3 pin designs are ready; make more by swapping covers.
2. **TikTok and Instagram slideshows (Stacker's playbook):** "I made this ebook in 4 minutes" slides, the cover reveal, the before/after. 2-3 a day per account.
3. **Reddit:** answer questions in r/Entrepreneur, r/juststart, r/coaching, r/KDP, r/selfpublish, r/EtsySellers, r/sidehustle, r/content_marketing. Help first; mention Pagemint only when it fits and when the subreddit allows it. Never post the same text twice.
4. **SEO:** use-case pages, free tools, comparison pages, and a blog post for each "how to make a lead magnet for X" search.
5. **Build in public on X:** daily numbers, what you shipped, what didn't work. Link in the second post of each thread.
6. **YouTube:** short tutorials ("How to make a lead magnet in 5 minutes", "Make a KDP interior for free").
7. **Affiliates:** revenue share only, no upfront cost.

## Numbers to watch every week

- Visitors to sign-up rate (target 5-10% from use-case pages).
- Sign-ups who write at least one chapter (activation; target 60%+).
- Free to paid within 14 days (target 3-5%).
- Lifetime seats sold, credit packs sold, referral sign-ups.

## Things to keep honest

- No fake reviews, testimonials or user counts anywhere. The site has none; add real ones as they come in, with permission.
- Amazon KDP asks publishers to disclose AI-generated content. The KDP page says so, and users should review what they publish.
- Revenue figures from the videos are the founders' claims.
