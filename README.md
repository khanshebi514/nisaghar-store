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
  address, notes) with validation, order summary, success page with order
  number.
- **Admin** (`/admin`) — locally saved orders with status toggle
  (New / Confirmed / Delivered / Cancelled).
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

## Deploying (Vercel)

1. Push this folder to a GitHub repository (or use `vercel` CLI).
2. Import the repo in Vercel — framework preset **Next.js**, no special
   settings or environment variables needed for this front-end version.
3. Add the real domain, then update `siteUrl` in `src/lib/brand.ts` so
   sitemap/canonical/OpenGraph URLs use the real domain, and redeploy.

## Known Limits — Read Before Running Ads

- **Orders are front-end only.** Checkout saves orders to the customer's own
  browser `localStorage`; the `/admin` page only sees orders placed in that
  same browser. There are **no order notifications yet**. The real admin
  dashboard with database + order-received notifications is roadmap step 5
  and must be built (backend/database, e.g. Supabase/Neon + email/WhatsApp
  alerts) **before** spending on Facebook ads, otherwise real customer orders
  will be lost.
- **Placeholder domain** (`nisaghar.example.com`) — replace in
  `src/lib/brand.ts` once decided.
- **Prices can change on Markaz.** Re-check product prices/availability on
  Markaz before listing or advertising; regenerate data if they change.
- **Delivery:** Rs 198 (Rs 99 delivery + Rs 99 cash handling) is added at
  checkout. For multi-item orders the final delivery charge is confirmed on
  the confirmation call, as stated on the cart/checkout pages.
- Product images are hot-linked from Markaz's image CDN
  (`static.markaz.app`). If Markaz changes image URLs, regenerate the data.
