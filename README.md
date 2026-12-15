<<<<<<< HEAD
# Pharmacy Store

An online shop for medicines and hospital equipment: customers pay, you deliver.

**Stack:** Next.js (App Router, TypeScript) · PostgreSQL + Prisma · Tailwind CSS · Paystack (mobile money + cards) · Nodemailer (email)

Storefront and admin are one app, so there is one thing to host and maintain.

## Run it locally

You need Node 20+ and Docker (or any PostgreSQL database).

```bash
cp .env.example .env          # then edit ADMIN_PASSWORD and AUTH_SECRET
docker compose up -d          # starts PostgreSQL
npm install
npm run db:push               # creates the tables
npm run db:seed               # demo categories, delivery zones, products
npm run dev                   # http://localhost:3000
```

Admin: http://localhost:3000/admin (password = `ADMIN_PASSWORD` in `.env`).

> This project was written without being able to run `npm install` in the build
> environment, so it has not been compiled yet. If `npm run build` shows a type
> error on first run, it will be small and local — send it over and it can be fixed quickly.

## What is included

| Area | Details |
| --- | --- |
| Storefront | Home, shop with filters (type, category, brand, strength, pack size, search, sort, pagination), product pages with specs and structured data for Google |
| Cart and checkout | Cookie cart, stock checks, delivery zones, Paystack (cards + MTN/Vodafone/AirtelTigo), bank transfer, pay-on-delivery (capped by `POD_MAX_MINOR`) |
| Prescriptions | Products can be flagged "prescription required"; checkout demands an upload; files are private and only the admin can open them |
| Quotes | "Request a quote" form plus WhatsApp links for equipment and bulk orders |
| Stock | Batches with expiry (medicines) and serial numbers (equipment); expired batches are not sold; orders use first-expiry-first-out; cancelling restores stock |
| Admin | Orders (status, mark paid, prescription, WhatsApp), products and batches, quotes, delivery zones, low-stock and expiring-soon alerts |
| Email | Order confirmations and status emails via any SMTP provider (Brevo, Resend, Gmail…). Without SMTP they are only logged |

## Swapping images and design

* **Colours and the Felduf gradient:** edit the block at the top of `tailwind.config.ts`. They are normal hex codes like `#1F6AD2`. Save and the whole site follows. The logo files in `public/brand` use the same colours.
* **Fonts:** `src/app/layout.tsx` (Fraunces for headings, DM Sans for text).
* **Images:** put files in `public/products/` and set the product's *Image URL* in the admin to `/products/your-file.jpg` (or any `https://` URL). Without an image a neutral placeholder is shown.
* **Homepage:** `src/app/page.tsx`. **Logo/name:** `NEXT_PUBLIC_STORE_NAME` and `src/components/Header.tsx`.

## Paystack setup

1. Create a Paystack account and put the secret key in `PAYSTACK_SECRET_KEY`.
2. In the Paystack dashboard set the webhook URL to `https://YOUR-DOMAIN/api/paystack/webhook`.
3. Set `SITE_URL` to your public address.

Payments are confirmed twice (return page + webhook) and the amount is checked, so a customer cannot mark an order paid by editing a URL.

## Deploying cheaply

The simplest setup is one small VPS (about $6–12/month) running this app with PostgreSQL on the same machine:

```bash
npm run build
npm run db:deploy      # apply migrations (use `npm run db:migrate` once locally first to create them)
npm run start          # put Caddy or Nginx in front for HTTPS
```

Put Cloudflare (free) in front for caching and DDoS protection, and take a daily
`pg_dump` backup to a separate location.

Prescription uploads are saved to `STORAGE_DIR` on the server's disk. On a
serverless host (for example Vercel) swap `src/lib/storage.ts` for S3 or Cloudflare R2.

## Before you go live

* Change `ADMIN_PASSWORD` and set a long random `AUTH_SECRET`.
* Check the rules for selling medicines online with the Ghana FDA and the Pharmacy Council, especially for prescription-only products.
* Add a privacy policy page (health-related orders are sensitive personal data).
* Replace the demo products with your real catalogue.

## Growing later

* More than a few thousand products: add database indexes for your common filters, and Meilisearch or Typesense for search.
* Higher order volume: switch email to SMS or the WhatsApp Business API, and add courier API dispatch.
* Several staff: add individual admin accounts (currently one shared password).
* Stock is already tracked per batch, so connecting to a POS or accounting system later is mostly an import/export job.
=======
# FeldufPharmacy
Sophisticated Pharmaceutical website created by the Codenojutsu Organization
>>>>>>> 12b225e4facd4d63ffd176c783d363e31a18279f
