# Pagemint

Turn any idea into a finished, designed ebook in minutes. Pagemint plans an outline you approve, writes every chapter, and exports a polished PDF with a cover, contents page, chapter openers and an optional call-to-action page. Made for lead magnets, guides, workbooks, checklists and Amazon KDP interiors.

![Pagemint editor](public/images/app-preview.png)

## What's included

- **App:** email sign-up and login, password reset, outline planning and editing, chapter writing with credits, a Markdown chapter editor, 8 themes, 3 page sizes (US Letter, A4, 6×9 KDP), PDF and Markdown export, referral links.
- **Billing:** Stripe Checkout for Starter and Pro (monthly and yearly), a capped founding lifetime deal, credit top-ups, the Stripe customer portal, and a signed, idempotent webhook.
- **Growth pages:** home page, 7 use-case landing pages (`/for/...`), pricing, a free outline generator that needs no account (`/try`), a free title generator, an affiliate page, sitemap, robots and structured data.
- **Marketing kit:** `docs/LAUNCH_PLAN.md`, `marketing/COPY.md` and ready-made images in `marketing/images/`.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Drizzle ORM on Postgres (embedded PGlite for local dev and tests) · Gemini or OpenAI · pdfkit · Stripe · Resend (optional).

## Run it locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. With no keys set, the app uses an embedded database in `./.data` and offline sample text instead of AI, so everything works out of the box. Add `GEMINI_API_KEY` to `.env.local` to write real chapters (see `.env.example`).

## Tests

```sh
npm run typecheck
npm run build && sh scripts/prepare-standalone.sh
npm test            # unit + API integration tests (runs the production build)
npm run test:e2e    # browser tests on 8 screen sizes; run `npx playwright install` once first
PW_ALL_BROWSERS=1 npm run test:e2e   # also runs Safari (WebKit) and Firefox engines
TEST_POSTGRES_URL=postgres://... npm test   # also runs the flow against a real Postgres server
```

GitHub Actions runs all of this, including the WebKit and Firefox engines, on every push.

## Deploy

See `docs/DEPLOY.md`. Short version: `cp .env.example .env`, fill it in, then `docker compose up -d --build` on your server. Caddy provides free HTTPS.

## Before going live, you set up

1. A domain pointed at your server.
2. `AUTH_SECRET`, `POSTGRES_PASSWORD` and `NEXT_PUBLIC_APP_URL` in `.env`.
3. A Gemini API key (free tier available) or an OpenAI key.
4. Stripe products: `STRIPE_SECRET_KEY=sk_test_... npm run stripe:setup -- --webhook https://<domain>/api/stripe/webhook`, then the customer portal. Test with card 4242 4242 4242 4242 before switching to live keys.
5. Optional: Resend for welcome and password-reset emails.
6. Your company name and support email for the Terms and Privacy pages, and a review of those templates.

## Project layout

```
src/app            pages and API routes
src/lib            auth, credits, AI, PDF, Stripe, content for landing pages
src/db             database schema and connection
drizzle/           SQL migrations (run automatically on start)
tests/             unit, integration and end-to-end tests
scripts/           Stripe setup, screenshot and marketing image generator
marketing/         launch copy and images
docs/              launch plan and deploy guide
```
