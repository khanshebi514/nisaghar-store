/**
 * Brand: NisaGhar (chosen by owner 17 Dec 2026). Domain not yet registered — replace siteUrl when live.
 */
export const brand = {
  name: "NisaGhar",
  tagline: "Aap, Aap ke Bachay, Aap ka Ghar",
  taglineEn: "For you, your children, and your home",
  description:
    "NisaGhar is a trusted care destination for women: skin care for you, gentle essentials for your children, and beautiful touches for your home. Cash on delivery across Pakistan, 3-5 day delivery, 7-day easy returns.",
  // Live on Vercel since 18 Dec 2026 — replace when nisaghar.com is registered.
  siteUrl: "https://nisaghar-store.vercel.app",
  // Owner's WhatsApp for order confirmation (supplied 18 Dec 2026).
  whatsappNumber: "923136666073",
  whatsappDisplay: "+92 313 6666073",
  deliveryFee: 198, // Rs 99 delivery + Rs 99 cash handling, added separately
  currency: "PKR",
} as const;

export const categories = [
  {
    slug: "women-skin-care",
    name: "Women Skin Care",
    short: "For Her Skin",
    navLabel: "Skin Care",
    blurb:
      "Skin care for you.",
    emoji: "🌸",
  },
  {
    slug: "kids-products",
    name: "Kids Products",
    short: "For Her Children",
    navLabel: "Kids",
    blurb:
      "Essentials for your children.",
    emoji: "🧸",
  },
  {
    slug: "home-decoration",
    name: "Home Decoration",
    short: "For Her Home",
    navLabel: "Home Decor",
    blurb:
      "Beautiful things for your home.",
    emoji: "🏡",
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
