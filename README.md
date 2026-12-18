# NisaGhar — Next.js E-Commerce Website

A complete Next.js (App Router + TypeScript) storefront for the Markaz reselling
project: **women's skin care, kids products and home decoration** for the woman
who cares for her skin, her children and her home —
*"Aap, Aap ke Bachay, Aap ka Ghar."*

> Brand name **NisaGhar** was chosen by the owner on 17 Dec 2026.
> The domain is not registered yet — set the real domain in
> `src/lib/brand.ts` (`siteUrl`) before launch.

## Simple Design

Owner direction (17 Dec 2026): the store must be **simple** — women customers
like simplicity and everything should be easy to find. So the design uses big
text, big buttons, a big search bar, large category tiles, plain everyday
words, few steps to order, and a mobile bottom navigation bar
(Home / Shop / Cart). No fake discounts, old prices, stock counts or reviews —
only real product data is shown.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## What's Inside

- **Home** — short hero, 3 large category tiles, Best Selling and Top Rated
  sections (real rating / loved-by evidence only), simple trust strip.
- **Shop** (`/shop`) — all **75 products** with category filter, search and
  sorting (featured / price / rating / most loved).
- **Category pages** (`/category/women-skin-care`, `/category/kids-products`,
  `/category/home-decoration`) — 25 products each, with SEO metadata.
- **Product pages** (`/product/[slug]`) — image gallery with thumbnails,
  **hover zoom on desktop and tap-to-zoom lightbox** using the original
  full-size images, quantity picker, Add to Cart, Buy Now (COD), delivery
  notes, related products, OpenGraph tags and Product JSON-LD.
- **Cart** — slide-in drawer + `/cart` page, quantity edit/remove, saved in
  `localStorage`, subtotal + Rs 198 delivery/cash handling + total.
- **Checkout** (`/checkout`) — cash-on-delivery form (name, phone, city,
  address, notes) with validation. On submit the order is saved to the
  database through `POST /api/orders` (prices are recomputed on the server,
  never trusted from the browser), then the success page shows the order
  number, the cash amount to pay at the door, and a big **WhatsApp
  confirmation button** with the full order prefilled.
- **Admin** (`/admin`) — password-protected dashboard listing every order
  (newest first) with customer details, items, totals and a status toggle
  (New / Confirmed / Delivered / Cancelled). Customer data is only served
  to the logged-in admin.
- **SEO** — metadata, `sitemap.xml`, `robots.txt`, canonical URLs, semantic
  headings, per-product metadata.

## Product Data

Products live in `src/data/products.json`, generated from the Excel sheet
`Markaz-Products-75-with-Images.xlsx` (75 products, 286 gallery images hosted
on `static.markaz.app`, loaded via `next/image` remote patterns).

Regenerate after editing the sheet (requires Python + `openpyxl`):

```bash
npm run generate:data
# or with a custom sheet path:
python3 scripts/generate-products.py /path/to/Markaz-Products-75-with-Images.xlsx
```

Sale price = Markaz price + round(price × commission%) from the sheet
(60% up to Rs 1,000, 50% above). Supplier, cost and commission are **never**
shown on the public website. Blank rating/loved-by in the sheet stays blank
on the site — nothing is invented.

To change a price manually, edit `price` for that product in
`src/data/products.json` (or change the sheet and regenerate).

## Orders: How They Reach You

Both order routes work together, exactly as the owner directed:

1. The customer fills the checkout form and submits.
2. The order is saved **directly to the database** and appears in the
   `/admin` dashboard with her name, phone, city, address, items and total.
3. The success page immediately shows a **WhatsApp confirmation button**.
   One tap opens WhatsApp with the complete order (order number, details,
   items, delivery, total to pay at the door) already typed — she just
   presses Send, so she knows her details reached you, and you get the
   same order on WhatsApp as a backup.
4. You call/WhatsApp her to confirm, place the order on Markaz, and move
   the dashboard status to Confirmed, then Delivered.

## Deploying (Vercel) + Environment Variables

1. Push this folder to GitHub and import the repo in Vercel — framework
   preset **Next.js**.
2. In the Vercel project, open **Storage / Marketplace** and add **Neon
   Postgres**. Vercel creates the database and sets `DATABASE_URL`
   automatically. The `orders` table is created by the app on first use.
3. In **Project Settings → Environment Variables**, set:
   - `ADMIN_PASSWORD` — a long private password for the `/admin` dashboard.
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — the WhatsApp number that receives
     order confirmations, country code first, digits only
     (Pakistan example: `923001234567`). If it is not set, the WhatsApp
     button is hidden and orders still reach the dashboard.
   - (`DATABASE_URL` comes from Neon in step 2 — see `.env.example`.)
4. Redeploy after setting the variables, then open `/admin` on the live
   site and log in with `ADMIN_PASSWORD`.
5. Add the real domain, then update `siteUrl` in `src/lib/brand.ts` so
   sitemap/canonical/OpenGraph URLs use the real domain, and redeploy.

Safety behaviour: in production, if `DATABASE_URL` is missing the order
API returns a clear error instead of pretending the order was saved, and
if `ADMIN_PASSWORD` is missing the dashboard stays locked. For local
development without `DATABASE_URL`, orders are saved to a gitignored
`.data/orders.json` file and the dashboard opens without a password
(with a visible dev-mode warning) so the whole flow is testable.

## Known Limits — Read Before Running Ads

- **Set the environment variables before running ads.** The dashboard +
  WhatsApp order system is built, but it only works live once `DATABASE_URL`
  (Neon), `ADMIN_PASSWORD` and `NEXT_PUBLIC_WHATSAPP_NUMBER` are set on
  Vercel as described above. Test one full order on the live site before
  spending on Facebook ads.
- **Placeholder domain** (`nisaghar.example.com`) — replace in
  `src/lib/brand.ts` once decided.
- **Prices can change on Markaz.** Re-check product prices/availability on
  Markaz before listing or advertising; regenerate data if they change.
- **Delivery:** Rs 198 (Rs 99 delivery + Rs 99 cash handling) is added at
  checkout. For multi-item orders the final delivery charge is confirmed on
  the confirmation call, as stated on the cart/checkout pages.
- Product images are hot-linked from Markaz's image CDN
  (`static.markaz.app`). If Markaz changes image URLs, regenerate the data.
