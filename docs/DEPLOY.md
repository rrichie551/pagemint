# Deploying Pagemint (free or nearly free)

Running costs at launch: your server (which you already have), a domain (about $10-15 a year), and AI usage. Gemini's free tier covers early testing; after that a chapter costs a fraction of a cent on Gemini Flash. Stripe charges per payment only.

> Vercel's free Hobby plan doesn't allow commercial use, so use your own server (below) or a paid plan elsewhere.

## Option A: your own server with Docker (recommended)

Needs Docker and Docker Compose on a Linux server with ports 80 and 443 open.

```sh
git clone https://github.com/<you>/pagemint.git && cd pagemint
cp .env.example .env
# Fill in .env: DOMAIN, NEXT_PUBLIC_APP_URL, AUTH_SECRET, POSTGRES_PASSWORD, GEMINI_API_KEY, Stripe values
docker compose up -d --build
docker compose logs -f app
```

Caddy gets a free HTTPS certificate for your domain automatically. Database migrations run when the app starts. Check `https://<your domain>/api/health`.

Back up the database daily:

```sh
docker compose exec -T db pg_dump -U pagemint pagemint | gzip > backup-$(date +%F).sql.gz
```

## Option B: managed database

Point `DATABASE_URL` at a free Supabase or Neon Postgres (add `?sslmode=require`), and run just the app container.

## Stripe

1. In test mode: `STRIPE_SECRET_KEY=sk_test_... npm run stripe:setup -- --webhook https://<domain>/api/stripe/webhook`, then copy the printed lines into `.env`.
2. Turn on the customer portal in Stripe (cancel, update card, switch plans).
3. Buy each plan with Stripe's test card 4242 4242 4242 4242 and check credits arrive.
4. Repeat step 1 with your live key when you're ready to take real payments.

## After deploying

- Submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools (both free).
- Optional free analytics: Cloudflare Web Analytics or Umami.
